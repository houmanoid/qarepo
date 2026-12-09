<#
.SYNOPSIS
    Installe le poste QA du toolkit sous Windows et lance OWASP Juice Shop.

.DESCRIPTION
    Ce que fait le script, dans l'ordre :
      1. vérifie le système (Windows 10 2004+ / 11, droits administrateur, winget) ;
      2. active WSL2 (redémarrage obligatoire la première fois, puis relancer le script) ;
      3. installe via winget ce qui manque : Git, Node.js LTS, Docker Desktop, Claude Code ;
      4. démarre Docker Desktop et attend que le moteur Docker réponde ;
      5. clone le dépôt qarepo (ou le met à jour s'il est déjà là) ;
      6. lance Juice Shop v17.3.0 (targets/juice-shop, lié à 127.0.0.1) ;
      7. installe les tests Playwright (npm ci + navigateur Chromium) ;
      8. lance les tests de fumée et affiche un bilan.

    Le script est idempotent : ce qui est déjà installé est conservé, on peut le
    relancer autant de fois que nécessaire (après le redémarrage WSL2 notamment).
    Journal complet : %TEMP%\installer-windows-<date>.log

.PARAMETER Dossier
    Dossier du dépôt qarepo. Par défaut : le dépôt qui contient ce script s'il est
    lancé depuis un clone, sinon %USERPROFILE%\qarepo.

.PARAMETER Branche
    Branche à cloner (défaut : main).

.PARAMETER Port
    Port local de Juice Shop (défaut : 3000).

.PARAMETER SansClaude
    N'installe pas Claude Code.

.PARAMETER SansTests
    N'installe pas Playwright et ne lance pas les tests de fumée.

.EXAMPLE
    .\scripts\installer-windows.ps1
.EXAMPLE
    .\scripts\installer-windows.ps1 -Dossier D:\qa\qarepo -Port 3001
#>
[CmdletBinding()]
param(
    [string]$Dossier,
    [string]$Branche = 'main',
    [ValidateRange(1, 65535)][int]$Port = 3000,
    [switch]$SansClaude,
    [switch]$SansTests
)

# Les commandes natives (git, docker, npm) écrivent sur stderr sans être en erreur :
# on vérifie leurs codes retour explicitement plutôt que de laisser PowerShell s'arrêter.
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'   # accélère Invoke-WebRequest sous PowerShell 5.1

$DepotUrl          = 'https://github.com/houmanoid/qarepo.git'
$JuiceShopUrl      = "http://127.0.0.1:$Port"
$NodeMinMajor      = 20
$DockerDesktopExe  = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
$CodeRedemarrage   = 3010

# ---------------------------------------------------------------- affichage
function Etape([string]$Texte)  { Write-Host "`n==> $Texte" -ForegroundColor Cyan }
function Ok([string]$Texte)     { Write-Host "  [OK] $Texte" -ForegroundColor Green }
function Alerte([string]$Texte) { Write-Host "  [!]  $Texte" -ForegroundColor Yellow }
function Echec([string]$Texte)  { throw $Texte }

function Verifier-CodeRetour([string]$Action) {
    if ($LASTEXITCODE -ne 0) { Echec "$Action a échoué (code $LASTEXITCODE)." }
}

# Recharge le PATH depuis le registre : les installations winget ne modifient pas
# la session en cours.
function Recharger-Path {
    $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $user    = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machine;$user"
    $docker = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
    if ((Test-Path $docker) -and ($env:Path -notlike "*$docker*")) { $env:Path += ";$docker" }
}

function Commande-Existe([string]$Nom) {
    return [bool](Get-Command $Nom -ErrorAction SilentlyContinue)
}

# Installe un paquet winget s'il est absent. Retourne $true si une installation a eu lieu.
function Installer-Winget([string]$Id, [string]$Nom) {
    winget list --id $Id --exact --accept-source-agreements --disable-interactivity *> $null
    if ($LASTEXITCODE -eq 0) {
        Ok "$Nom déjà installé (winget : $Id)"
        return $false
    }
    Write-Host "  Installation de $Nom..."
    # Out-Host : la sortie de winget s'affiche sans devenir la valeur de retour de la fonction.
    winget install --id $Id --exact --silent --accept-package-agreements --accept-source-agreements --disable-interactivity | Out-Host
    # 0x8A15002B (pas de mise à jour applicable) et 0x8A150061 (déjà installé) ne sont pas des erreurs.
    $tolere = @(0, $CodeRedemarrage, -1978335189, -1978335135)
    if ($tolere -notcontains $LASTEXITCODE) { Echec "installation de $Nom ($Id) : code winget $LASTEXITCODE." }
    Recharger-Path
    Ok "$Nom installé"
    return $true
}

function Attendre-Url([string]$Url, [int]$Secondes) {
    $limite = (Get-Date).AddSeconds($Secondes)
    while ((Get-Date) -lt $limite) {
        try {
            $r = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
            if ($r.StatusCode -eq 200) { return $true }
        } catch { }
        Start-Sleep -Seconds 3
    }
    return $false
}

# Le moteur Docker est prêt quand il répond à de vraies requêtes d'API (version du serveur
# ET liste des images), plusieurs fois de suite : au démarrage, Docker Desktop accepte déjà
# des connexions mais renvoie « Bad Gateway » tant que la machine virtuelle n'est pas prête.
function Test-MoteurDocker {
    $v = docker version --format '{{.Server.Version}}' 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $v) { return $false }
    docker image ls --quiet *> $null
    return ($LASTEXITCODE -eq 0)
}

function Attendre-MoteurDocker([int]$Secondes) {
    $limite = (Get-Date).AddSeconds($Secondes)
    $succes = 0
    while ((Get-Date) -lt $limite) {
        if (Test-MoteurDocker) { $succes++ } else { $succes = 0 }
        if ($succes -ge 3) { return $true }
        Start-Sleep -Seconds 3
    }
    return $false
}

$journal = Join-Path $env:TEMP ("installer-windows-{0:yyyyMMdd-HHmmss}.log" -f (Get-Date))
Start-Transcript -Path $journal | Out-Null

try {
    # ------------------------------------------------------------ 1. système
    Etape '1/8 Vérification du système'
    $build = [Environment]::OSVersion.Version.Build
    if ($build -lt 19041) {
        Echec "Windows build $build : WSL2 et Docker Desktop demandent Windows 10 version 2004 (build 19041) ou plus récent."
    }
    Ok "Windows build $build"

    $identite = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    if (-not $identite.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        Echec "lancez PowerShell en administrateur (clic droit > Exécuter en tant qu'administrateur) puis relancez le script."
    }
    Ok 'droits administrateur'

    if (-not (Commande-Existe 'winget')) {
        Echec "winget introuvable : installez « App Installer » depuis le Microsoft Store (https://apps.microsoft.com/detail/9NBLGGH4NNS1) puis relancez."
    }
    Ok "winget $(winget --version)"

    $cs = Get-CimInstance Win32_ComputerSystem
    $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
    if (-not $cs.HypervisorPresent -and -not $cpu.VirtualizationFirmwareEnabled) {
        Alerte "la virtualisation semble désactivée dans le BIOS/UEFI : WSL2 et Docker ne démarreront pas sans elle (voir docs/installation-windows.md)."
    } else {
        Ok 'virtualisation matérielle disponible'
    }

    # ------------------------------------------------------------ 2. WSL2
    Etape '2/8 WSL2'
    $fonctions = 'Microsoft-Windows-Subsystem-Linux', 'VirtualMachinePlatform'
    $etats = $fonctions | ForEach-Object { (Get-WindowsOptionalFeature -Online -FeatureName $_).State.ToString() }
    $aActiver = @()
    for ($i = 0; $i -lt $fonctions.Count; $i++) {
        if (@('Enabled', 'EnablePending') -notcontains $etats[$i]) { $aActiver += $fonctions[$i] }
    }
    if ($aActiver.Count -gt 0) {
        Write-Host "  Activation de : $($aActiver -join ', ')..."
        foreach ($f in $aActiver) {
            Enable-WindowsOptionalFeature -Online -FeatureName $f -All -NoRestart -ErrorAction Stop | Out-Null
        }
        $etats = @('EnablePending')
    }
    if ($etats -contains 'EnablePending') {
        Alerte 'WSL2 est activé : un redémarrage de Windows est OBLIGATOIRE avant de continuer.'
        Write-Host "`n  Après le redémarrage, rouvrez PowerShell en administrateur et relancez la même commande :" -ForegroundColor Yellow
        Write-Host "  le script reprendra où il s'est arrêté." -ForegroundColor Yellow
        $reponse = Read-Host '  Redémarrer maintenant ? (o/N)'
        if ($reponse -match '^[oOyY]') { Stop-Transcript -ErrorAction SilentlyContinue | Out-Null; Restart-Computer -Force }
        exit $CodeRedemarrage
    }
    # Installe ou met à jour le noyau Linux de WSL (nécessaire au premier lancement).
    Write-Host '  Mise à jour du noyau WSL...'
    wsl.exe --update
    if ($LASTEXITCODE -ne 0) { Alerte 'wsl --update a échoué : Docker Desktop proposera la mise à jour au premier lancement.' }
    wsl.exe --set-default-version 2 *> $null
    Ok 'WSL2 actif'

    # ------------------------------------------------------------ 3. logiciels
    Etape '3/8 Logiciels (Git, Node.js LTS, Docker Desktop, Claude Code)'
    Recharger-Path

    if (Commande-Existe 'git') { Ok "Git déjà présent ($(git --version))" }
    else { [void](Installer-Winget 'Git.Git' 'Git') }

    $nodeMajor = 0
    if (Commande-Existe 'node') { $nodeMajor = [int]((node -v) -replace '^v(\d+).*', '$1') }
    if ($nodeMajor -ge $NodeMinMajor) { Ok "Node.js déjà présent ($(node -v), >= $NodeMinMajor)" }
    else {
        if ($nodeMajor -gt 0) { Alerte "Node.js v$nodeMajor trop ancien pour Playwright : installation de la LTS" }
        [void](Installer-Winget 'OpenJS.NodeJS.LTS' 'Node.js LTS')
    }

    $dockerInstalle = $false
    if (Test-Path $DockerDesktopExe) { Ok 'Docker Desktop déjà présent' }
    else { $dockerInstalle = Installer-Winget 'Docker.DockerDesktop' 'Docker Desktop' }

    if ($SansClaude) { Alerte 'Claude Code ignoré (-SansClaude)' }
    elseif (Commande-Existe 'claude') { Ok "Claude Code déjà présent ($(claude --version))" }
    else { [void](Installer-Winget 'Anthropic.ClaudeCode' 'Claude Code') }

    Recharger-Path
    foreach ($c in 'git', 'node', 'npm') {
        if (-not (Commande-Existe $c)) { Echec "$c introuvable après installation : fermez PowerShell, rouvrez-le en administrateur et relancez le script." }
    }

    # ------------------------------------------------------------ 4. Docker
    Etape '4/8 Démarrage de Docker Desktop'
    if (-not (Test-MoteurDocker)) {
        if (-not (Test-Path $DockerDesktopExe)) { Echec "Docker Desktop introuvable ($DockerDesktopExe)." }
        if (-not (Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue)) { Start-Process -FilePath $DockerDesktopExe }
        Write-Host '  Attente du moteur Docker (jusqu''à 5 minutes au premier lancement).'
        Write-Host '  Si une fenêtre le demande : acceptez les conditions d''utilisation, choisissez'
        Write-Host '  « Use recommended settings » et passez la connexion au compte Docker (Skip).' -ForegroundColor Yellow
    }
    if (-not (Attendre-MoteurDocker 300)) {
        if ($dockerInstalle) {
            Alerte 'Docker vient d''être installé : fermez votre session Windows (ou redémarrez) pour activer le groupe docker-users, puis relancez le script.'
            exit $CodeRedemarrage
        }
        Echec 'le moteur Docker ne répond pas après 5 minutes. Ouvrez Docker Desktop, attendez « Engine running » en bas à gauche, puis relancez le script.'
    }
    Ok "Docker prêt (moteur $(docker version --format '{{.Server.Version}}'))"

    # ------------------------------------------------------------ 5. dépôt
    Etape '5/8 Dépôt qarepo'
    if (-not $Dossier) {
        $racineScript = if ($PSScriptRoot) { Split-Path $PSScriptRoot -Parent } else { $null }
        if ($racineScript -and (Test-Path (Join-Path $racineScript 'targets\juice-shop\docker-compose.yml'))) {
            $Dossier = $racineScript
        } else {
            $Dossier = Join-Path $env:USERPROFILE 'qarepo'
        }
    }
    $Dossier = [IO.Path]::GetFullPath($Dossier)

    # Les fichiers créés en administrateur appartiennent au groupe Administrateurs :
    # on déclare le dossier sûr pour que git fonctionne aussi dans une session normale.
    $sur = $Dossier -replace '\\', '/'
    $dejaSurs = @(git config --global --get-all safe.directory)
    if ($dejaSurs -notcontains $sur) { git config --global --add safe.directory $sur }

    if (Test-Path (Join-Path $Dossier '.git')) {
        Ok "dépôt déjà présent : $Dossier"
        $modifs = git -C $Dossier status --porcelain
        if ($modifs) {
            Alerte 'modifications locales détectées : mise à jour ignorée (dépôt laissé tel quel).'
        } else {
            git -C $Dossier pull --ff-only
            if ($LASTEXITCODE -eq 0) { Ok 'dépôt à jour' } else { Alerte 'mise à jour impossible (branche locale ou divergente) : dépôt laissé tel quel.' }
        }
    } elseif ((Test-Path $Dossier) -and (Get-ChildItem $Dossier -Force | Select-Object -First 1)) {
        Echec "$Dossier existe et n'est pas un dépôt git : choisissez un autre dossier avec -Dossier."
    } else {
        git clone --branch $Branche $DepotUrl $Dossier
        Verifier-CodeRetour 'git clone'
        Ok "dépôt cloné dans $Dossier"
    }

    # ------------------------------------------------------------ 6. Juice Shop
    Etape "6/8 OWASP Juice Shop (127.0.0.1:$Port)"
    $env:JUICE_SHOP_PORT = "$Port"
    Push-Location (Join-Path $Dossier 'targets\juice-shop')
    try {
        # Le moteur peut redémarrer entre l'étape 4 et ici (mise à jour WSL, mode économie) :
        # on le revérifie, et on réessaie si Docker répond encore « Bad Gateway ».
        for ($essai = 1; $essai -le 3; $essai++) {
            if (-not (Attendre-MoteurDocker 180)) {
                Echec 'le moteur Docker ne répond pas (Docker Desktop encore en démarrage ou arrêté). Attendez « Engine running » dans Docker Desktop puis relancez le script.'
            }
            $sortie = docker compose up -d 2>&1 | ForEach-Object { "$_" }
            $code = $LASTEXITCODE
            $sortie | Out-Host
            if ($code -eq 0) { break }
            $texte = $sortie -join "`n"
            if ($texte -match 'port is already allocated|address already in use|Only one usage of each socket address|ports are not available') {
                Echec "le port $Port est déjà utilisé par une autre application : relancez avec -Port 3001."
            }
            if ($texte -match 'Bad Gateway|docker_engine|Internal Server Error|daemon is not running|error during connect') {
                if ($essai -lt 3) { Alerte "moteur Docker pas encore prêt (essai $essai/3) : nouvelle tentative dans 15 s..."; Start-Sleep -Seconds 15; continue }
                Echec 'le moteur Docker répond encore « Bad Gateway » : redémarrez Docker Desktop (icône de la baleine > Restart), attendez « Engine running » puis relancez le script.'
            }
            Echec "docker compose up a échoué (code $code) : voir le message ci-dessus."
        }
    } finally { Pop-Location }
    Write-Host '  Attente du démarrage de Juice Shop (premier lancement : téléchargement ~150 Mo)...'
    if (-not (Attendre-Url "$JuiceShopUrl/rest/admin/application-version" 180)) {
        Echec "Juice Shop ne répond pas sur $JuiceShopUrl. Voir : docker compose logs (dans targets\juice-shop)."
    }
    $version = (Invoke-RestMethod "$JuiceShopUrl/rest/admin/application-version").version
    Ok "Juice Shop $version répond sur $JuiceShopUrl"

    # ------------------------------------------------------------ 7. Playwright
    $testsDir = Join-Path $Dossier 'functional\automated\juice-shop'
    $resultatTests = 'non lancés'
    if ($SansTests) {
        Etape '7/8 Playwright'; Alerte 'ignoré (-SansTests)'
        Etape '8/8 Tests de fumée'; Alerte 'ignoré (-SansTests)'
    } else {
        Etape '7/8 Playwright (dépendances npm + Chromium)'
        Push-Location $testsDir
        try {
            $lock = Get-Item 'package-lock.json'
            $installe = Get-Item 'node_modules\.package-lock.json' -ErrorAction SilentlyContinue
            if ($installe -and $installe.LastWriteTime -ge $lock.LastWriteTime) {
                Ok 'dépendances npm déjà installées'
            } else {
                npm.cmd ci --no-audit --no-fund --loglevel=error
                Verifier-CodeRetour 'npm ci'
                Ok 'dépendances npm installées'
            }
            npx.cmd --no-install playwright install chromium
            Verifier-CodeRetour 'playwright install chromium'
            Ok "navigateur prêt ($(npx.cmd --no-install playwright --version))"

            # -------------------------------------------------------- 8. tests
            Etape '8/8 Tests de fumée'
            $env:JUICE_SHOP_URL = $JuiceShopUrl
            npx.cmd --no-install playwright test tests/smoke.spec.ts --reporter=list
            if ($LASTEXITCODE -eq 0) { $resultatTests = 'OK'; Ok 'tests de fumée OK' }
            else { $resultatTests = 'en échec'; Alerte 'des tests de fumée échouent : ouvrez le rapport avec « npm run report ».' }
        } finally { Pop-Location }
    }

    # ------------------------------------------------------------ bilan
    Write-Host "`nInstallation terminée." -ForegroundColor Green
    Write-Host "  Dépôt          : $Dossier"
    Write-Host "  Juice Shop     : $JuiceShopUrl (v$version)"
    Write-Host "  Tests de fumée : $resultatTests"
    Write-Host "  Relancer tests : cd `"$testsDir`" ; npm test"
    Write-Host "  Arrêter l'app  : cd `"$(Join-Path $Dossier 'targets\juice-shop')`" ; docker compose down"
    if (-not $SansClaude) { Write-Host "  Claude Code    : ouvrez un NOUVEAU terminal, cd `"$Dossier`" ; claude" }
    Write-Host "  Journal        : $journal"
    Start-Process $JuiceShopUrl
} catch {
    Write-Host "`n  [ERREUR] $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "  Corrigez le point ci-dessus puis relancez le script (il reprend où il s'est arrêté)."
    Write-Host "  Journal : $journal"
    exit 1
} finally {
    # Exécuté aussi lors d'un « exit » (redémarrage demandé, erreur).
    Stop-Transcript -ErrorAction SilentlyContinue | Out-Null
}
