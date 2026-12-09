# Installer le poste QA sous Windows (Juice Shop + Playwright + Claude Code)

Ce guide installe, sur un PC Windows, tout ce qu'il faut pour travailler avec le toolkit :

| Outil | Rôle | Source |
|---|---|---|
| WSL2 | Sous-système Linux, requis par Docker Desktop | Fonctions Windows |
| Git | Cloner le dépôt `qarepo` | winget `Git.Git` |
| Node.js LTS | Exécuter Playwright | winget `OpenJS.NodeJS.LTS` |
| Docker Desktop | Lancer OWASP Juice Shop en conteneur | winget `Docker.DockerDesktop` |
| Claude Code | Travailler avec les skills et agents du dépôt | winget `Anthropic.ClaudeCode` |
| Juice Shop v17.3.0 | Application cible, sur `http://127.0.0.1:3000` | `targets/juice-shop/` |
| Playwright + Chromium | Tests automatisés | `functional/automated/juice-shop/` |

Le script `scripts/installer-windows.ps1` fait tout cela en une commande. Il est **idempotent** : ce qui est déjà installé est conservé, et on le relance simplement après chaque étape manuelle (redémarrage, premier lancement de Docker).

Durée : 20 à 40 minutes selon la connexion, dont un redémarrage.

---

## 1. Prérequis

- Windows 10 version 2004 (build 19041) ou plus récent, ou Windows 11. Vérifier avec `winver`.
- Un compte **administrateur** sur le PC.
- 8 Go de RAM conseillés, 15 Go d'espace disque libre.
- **Virtualisation activée** dans le BIOS/UEFI. Vérifier : Gestionnaire des tâches > Performance > Processeur > « Virtualisation : Activé ». Si elle est désactivée, redémarrer dans le BIOS/UEFI et activer « Intel VT-x » / « Intel Virtualization Technology » ou « AMD-V » / « SVM Mode ».
- **winget** présent (inclus dans Windows 11 et Windows 10 à jour). Vérifier avec `winget --version`. Sinon, installer « App Installer » depuis le Microsoft Store.
- Port `3000` libre (sinon utiliser `-Port 3001`, voir plus bas).

## 2. Ouvrir PowerShell en administrateur

Menu Démarrer > taper `PowerShell` > clic droit sur **Windows PowerShell** (ou **Terminal**) > **Exécuter en tant qu'administrateur** > Oui.

Le script refuse de démarrer sans ces droits : il en a besoin pour activer WSL2 et installer Docker Desktop.

## 3. Lancer le script

Copier-coller ces trois lignes dans la fenêtre PowerShell administrateur :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
Invoke-WebRequest https://raw.githubusercontent.com/houmanoid/qarepo/main/scripts/installer-windows.ps1 -OutFile "$env:TEMP\installer-windows.ps1"
& "$env:TEMP\installer-windows.ps1"
```

- La 1re ligne autorise l'exécution de scripts **uniquement dans cette fenêtre** (la politique de sécurité de Windows n'est pas modifiée durablement).
- La 2e télécharge le script, la 3e le lance.

Si le dépôt est déjà cloné, on peut aussi lancer le script depuis le clone : il utilisera alors ce dossier au lieu de `%USERPROFILE%\qarepo`.

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
cd $env:USERPROFILE\qarepo
.\scripts\installer-windows.ps1
```

### Options

| Option | Effet | Défaut |
|---|---|---|
| `-Dossier D:\qa\qarepo` | Où cloner le dépôt | `%USERPROFILE%\qarepo` |
| `-Branche nom` | Branche à cloner | `main` |
| `-Port 3001` | Port local de Juice Shop | `3000` |
| `-SansClaude` | Ne pas installer Claude Code | |
| `-SansTests` | Ne pas installer Playwright ni lancer les tests | |

Exemple : `& "$env:TEMP\installer-windows.ps1" -Dossier D:\qa\qarepo -Port 3001`

## 4. Ce que fait le script, et les étapes manuelles

Le script affiche 8 étapes. Trois moments demandent une action de votre part, uniquement lors de la première installation.

### Étape 2/8 : WSL2, redémarrage obligatoire

Au premier passage, le script active les fonctions Windows « Sous-système Windows pour Linux » et « Plateforme de machine virtuelle », puis s'arrête :

```
[!]  WSL2 est activé : un redémarrage de Windows est OBLIGATOIRE avant de continuer.
Redémarrer maintenant ? (o/N)
```

1. Répondre `o` (ou redémarrer soi-même).
2. Après le redémarrage, **rouvrir PowerShell en administrateur** et relancer les lignes de la section 3.
3. Le script saute ce qui est fait et continue (mise à jour du noyau WSL, installation des logiciels).

### Étape 4/8 : premier lancement de Docker Desktop

Le script ouvre Docker Desktop et attend jusqu'à 5 minutes que le moteur réponde vraiment (trois réponses de l'API d'affilée : au démarrage, Docker accepte déjà des connexions mais renvoie « Bad Gateway »). À la première ouverture, une fenêtre Docker s'affiche :

1. **Accepter** les conditions d'utilisation (Docker Subscription Service Agreement). Docker Desktop est gratuit pour un usage personnel, l'éducation et les entreprises de moins de 250 salariés et moins de 10 M$ de chiffre d'affaires ; au-delà, une licence payante est nécessaire. À vérifier avant de l'installer chez un client.
2. Choisir **Use recommended settings**.
3. La connexion à un compte Docker est facultative : **Skip**.
4. Attendre l'indicateur vert « Engine running » en bas à gauche.

Si le délai est dépassé :

- Docker vient d'être installé : le script demande de **fermer la session Windows** (ou redémarrer) pour que votre compte entre dans le groupe `docker-users`. Puis relancer le script.
- Sinon : attendre « Engine running » dans Docker Desktop, puis relancer le script.

> Si le compte administrateur utilisé pour l'installation n'est pas votre compte habituel, ajoutez votre compte au groupe `docker-users` (Gestion de l'ordinateur > Utilisateurs et groupes locaux > Groupes > docker-users), puis fermez la session.

### Étape 5/8 : accès au dépôt

Le dépôt `houmanoid/qarepo` est public : le clonage ne demande pas d'identifiants. S'il devient privé, Git ouvrira une fenêtre de connexion GitHub (Git Credential Manager) : se connecter avec le compte qui a accès au dépôt.

### Étapes automatiques

| Étape | Action | Si c'est déjà fait |
|---|---|---|
| 1/8 | Vérifie Windows, droits admin, winget, virtualisation | |
| 3/8 | Installe Git, Node.js LTS, Docker Desktop, Claude Code via winget | Conservé (Node.js conservé s'il est en v20 ou plus) |
| 5/8 | Clone `qarepo` | `git pull --ff-only`, sauf s'il y a des modifications locales |
| 6/8 | `docker compose up -d` dans `targets/juice-shop/`, attend la réponse de l'API | Conteneur conservé |
| 7/8 | `npm ci` puis `npx playwright install chromium` | `npm ci` sauté si `package-lock.json` n'a pas changé |
| 8/8 | Lance `tests/smoke.spec.ts` contre `http://127.0.0.1:3000` | Relancé à chaque fois |

À la fin, le script affiche un bilan et ouvre Juice Shop dans le navigateur. Le journal complet est dans `%TEMP%\installer-windows-<date>.log`.

## 5. Vérification finale

Ouvrir un **nouveau** PowerShell (pas besoin d'être administrateur) pour que le PATH soit à jour, puis :

```powershell
git --version                 # git version 2.x
node -v                       # v20 ou plus
docker version --format "{{.Server.Version}}"   # version du moteur Docker
claude --version              # x.y.z (Claude Code)
wsl --status                  # « Version par défaut : 2 »

cd $env:USERPROFILE\qarepo\targets\juice-shop
docker compose ps             # STATUS : Up ... (healthy)
Invoke-RestMethod http://127.0.0.1:3000/rest/admin/application-version   # version : 17.3.0

cd ..\..\functional\automated\juice-shop
$env:JUICE_SHOP_URL = "http://127.0.0.1:3000"
npx playwright test tests/smoke.spec.ts   # 4 passed
```

Puis ouvrir <http://127.0.0.1:3000> : la boutique Juice Shop s'affiche.

Dernier point, Claude Code : `cd $env:USERPROFILE\qarepo` puis `claude`. Au premier lancement, la connexion se fait dans le navigateur (compte Claude Pro, Max, Team, Enterprise ou Console requis). Les skills et agents de `.claude/` sont chargés automatiquement.

## 6. Utilisation au quotidien

```powershell
# Démarrer / arrêter Juice Shop (Docker Desktop doit être lancé)
cd $env:USERPROFILE\qarepo\targets\juice-shop
docker compose up -d
docker compose down          # remet aussi l'application dans son état initial

# Lancer les tests
cd $env:USERPROFILE\qarepo\functional\automated\juice-shop
npm test
npm run report               # rapport HTML

# Mettre à jour les outils
winget upgrade --all
```

Claude Code installé par winget ne se met pas à jour tout seul : `winget upgrade Anthropic.ClaudeCode`.

## 7. Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| « l'exécution de scripts est désactivée sur ce système » | ExecutionPolicy | Relancer la ligne `Set-ExecutionPolicy -Scope Process ...` dans la même fenêtre |
| « lancez PowerShell en administrateur » | Fenêtre non élevée | Voir section 2 |
| « winget introuvable » | App Installer absent ou ancien | Microsoft Store > « App Installer » > Mettre à jour |
| Docker Desktop : « Virtualization support not detected » | Virtualisation désactivée dans le BIOS | Voir prérequis |
| Docker Desktop : « WSL needs updating » | Noyau WSL ancien | `wsl --update` en administrateur, puis redémarrer Docker Desktop |
| `git`, `node` ou `claude` « n'est pas reconnu » | PATH de la fenêtre pas à jour | Fermer et rouvrir PowerShell |
| `docker compose up` échoue avec « port is already allocated » | Port 3000 pris par une autre application | Relancer avec `-Port 3001` |
| « request returned Bad Gateway for API route ... docker_engine » | Moteur Docker encore en démarrage | Le script attend et réessaie 3 fois ; si l'erreur persiste : Docker Desktop > icône baleine > Restart, attendre « Engine running », relancer le script |
| « Juice Shop ne répond pas » | Image encore en téléchargement, ou conteneur en erreur | `docker compose logs` dans `targets\juice-shop`, puis relancer le script |
| `git` : « detected dubious ownership » | Dépôt créé en administrateur | `git config --global --add safe.directory C:/Users/<vous>/qarepo` (le script le fait pour le compte qui l'a lancé) |
| Tests de fumée en échec | Voir le rapport | `npm run report` dans `functional\automated\juice-shop` |

## 8. Sécurité

Juice Shop est **volontairement vulnérable**. Le conteneur est lié à `127.0.0.1` : il n'est pas joignable depuis le réseau local. Ne pas modifier cette liaison, ne pas exposer le port, et arrêter le conteneur (`docker compose down`) quand il ne sert pas.

## 9. Désinstaller

```powershell
cd $env:USERPROFILE\qarepo\targets\juice-shop ; docker compose down --rmi all
winget uninstall Anthropic.ClaudeCode
winget uninstall Docker.DockerDesktop
winget uninstall OpenJS.NodeJS.LTS
winget uninstall Git.Git
Remove-Item -Recurse -Force $env:USERPROFILE\qarepo, $env:LOCALAPPDATA\ms-playwright
```
