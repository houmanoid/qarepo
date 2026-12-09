#!/usr/bin/env bash
# =============================================================================
# installer-playwright.sh — installe en une commande un poste de test Playwright
# sous Linux (Ubuntu / Debian et dérivés).
#
# Ce que fait le script :
#   1. vérifie le système (distribution de la famille Debian, droits sudo) ;
#   2. installe les outils de base (curl, git, ca-certificates) ;
#   3. installe Node.js LTS (binaire officiel nodejs.org) si absent ou trop ancien ;
#   4. installe le projet Playwright :
#        - par défaut : le projet exemple du dépôt (functional/automated/juice-shop),
#        - avec --nouveau-projet DIR : un projet minimal neuf, prêt pour un client ;
#   5. télécharge les navigateurs ET leurs dépendances système ;
#   6. vérifie l'installation (version, test de fumée si Juice Shop répond).
#
# Le script est idempotent : on peut le relancer sans risque.
#
# Usage :
#   ./scripts/installer-playwright.sh                       # projet exemple du dépôt
#   ./scripts/installer-playwright.sh --nouveau-projet ~/pw-client-x
#   ./scripts/installer-playwright.sh --navigateurs tous    # chromium + firefox + webkit
#   ./scripts/installer-playwright.sh --aide
#
# Variables d'environnement utiles :
#   NODE_MAJOR=24          version majeure de Node.js à installer (défaut : 24, LTS)
#   JUICE_SHOP_URL=...     adresse de l'application cible (défaut : http://localhost:3000)
# =============================================================================
set -euo pipefail

# ---------------------------------------------------------------- paramètres
NODE_MAJOR="${NODE_MAJOR:-24}"
NODE_MIN_MAJOR=20                         # minimum accepté par Playwright
PLAYWRIGHT_VERSION="${PLAYWRIGHT_VERSION:-1.63.0}"  # aligné sur le projet du dépôt
JUICE_SHOP_URL="${JUICE_SHOP_URL:-http://localhost:3000}"
BROWSERS="chromium"
NEW_PROJECT_DIR=""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
EXAMPLE_DIR="${REPO_ROOT}/functional/automated/juice-shop"

# ---------------------------------------------------------------- affichage
c_bleu='\033[1;34m'; c_vert='\033[1;32m'; c_jaune='\033[1;33m'; c_rouge='\033[1;31m'; c_fin='\033[0m'
etape()  { printf "\n${c_bleu}==> %s${c_fin}\n" "$*"; }
ok()     { printf "${c_vert}  ✔ %s${c_fin}\n" "$*"; }
alerte() { printf "${c_jaune}  ! %s${c_fin}\n" "$*"; }
erreur() { printf "${c_rouge}  ✘ %s${c_fin}\n" "$*" >&2; exit 1; }

aide() {
  sed -n '2,/^# =====/p' "$0" | sed 's/^# \{0,1\}//; /^=====/d'
  exit 0
}

# ---------------------------------------------------------------- arguments
while [[ $# -gt 0 ]]; do
  case "$1" in
    --nouveau-projet) NEW_PROJECT_DIR="${2:?chemin attendu après --nouveau-projet}"; shift 2 ;;
    --navigateurs)
      case "${2:-}" in
        chromium) BROWSERS="chromium" ;;
        tous)     BROWSERS="chromium firefox webkit" ;;
        *) erreur "--navigateurs attend 'chromium' ou 'tous'" ;;
      esac; shift 2 ;;
    -h|--aide|--help) aide ;;
    *) erreur "option inconnue : $1 (voir --aide)" ;;
  esac
done

# ---------------------------------------------------------------- 1. système
etape "1/6 Vérification du système"
[[ "$(uname -s)" == "Linux" ]] || erreur "ce script est prévu pour Linux."
# shellcheck disable=SC1091
. /etc/os-release
if [[ "${ID:-}" != "debian" && "${ID:-}" != "ubuntu" && "${ID_LIKE:-}" != *debian* && "${ID_LIKE:-}" != *ubuntu* ]]; then
  erreur "distribution « ${PRETTY_NAME:-inconnue} » non prise en charge (Ubuntu/Debian attendus). Voir docs/playwright-deploiement.md, section « Autres distributions »."
fi
ok "${PRETTY_NAME}"

if [[ "$(id -u)" -eq 0 ]]; then
  SUDO=""
else
  command -v sudo >/dev/null || erreur "sudo est requis pour installer les paquets système."
  SUDO="sudo"
  $SUDO -v || erreur "droits sudo refusés."
fi
ok "droits d'administration disponibles"

# ---------------------------------------------------------------- 2. outils de base
etape "2/6 Outils de base (curl, git, xz, ca-certificates)"
export DEBIAN_FRONTEND=noninteractive
$SUDO apt-get update -qq
$SUDO apt-get install -y -qq curl ca-certificates git xz-utils >/dev/null
ok "outils installés"

# ---------------------------------------------------------------- 3. Node.js
etape "3/6 Node.js (LTS ${NODE_MAJOR}.x)"
node_major_actuel() { node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || true; }
actuel="$(node_major_actuel)"
if [[ -n "${actuel}" && "${actuel}" -ge "${NODE_MIN_MAJOR}" ]]; then
  ok "Node.js $(node -v) déjà présent (≥ ${NODE_MIN_MAJOR}), conservé"
else
  [[ -n "${actuel}" ]] && alerte "Node.js v${actuel} trop ancien, installation de ${NODE_MAJOR}.x"
  # Binaire officiel de nodejs.org, vérifié par somme SHA-256, installé dans /usr/local.
  case "$(uname -m)" in
    x86_64)  node_arch="x64" ;;
    aarch64) node_arch="arm64" ;;
    *) erreur "architecture $(uname -m) non prise en charge par ce script." ;;
  esac
  base_url="https://nodejs.org/dist/latest-v${NODE_MAJOR}.x"
  tmp="$(mktemp -d)"
  curl -fsSL "${base_url}/SHASUMS256.txt" -o "${tmp}/SHASUMS256.txt"
  archive="$(grep -oE "node-v[0-9.]+-linux-${node_arch}\.tar\.xz" "${tmp}/SHASUMS256.txt" | head -1)"
  [[ -n "${archive}" ]] || erreur "archive Node.js ${NODE_MAJOR}.x introuvable sur nodejs.org."
  curl -fsSL "${base_url}/${archive}" -o "${tmp}/${archive}"
  (cd "${tmp}" && grep " ${archive}\$" SHASUMS256.txt | sha256sum -c --quiet -) || erreur "somme de contrôle Node.js invalide."
  $SUDO tar -xJf "${tmp}/${archive}" -C /usr/local --strip-components=1 --no-same-owner \
    --exclude='CHANGELOG.md' --exclude='LICENSE' --exclude='README.md'
  rm -rf "${tmp}"
  hash -r
  ok "Node.js $(node -v) et npm $(npm -v) installés"
fi

# ---------------------------------------------------------------- 4. projet
etape "4/6 Projet Playwright"
creer_nouveau_projet() {
  local dir="$1"
  mkdir -p "${dir}/tests"
  if [[ -f "${dir}/package.json" ]]; then
    alerte "${dir}/package.json existe déjà : fichiers du projet conservés"
  else
    cat > "${dir}/package.json" <<EOF
{
  "name": "$(basename "${dir}" | tr '[:upper:] ' '[:lower:]-')",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:ui": "playwright test --ui",
    "report": "playwright show-report reports/html"
  },
  "devDependencies": {
    "@playwright/test": "${PLAYWRIGHT_VERSION}"
  }
}
EOF
    cat > "${dir}/playwright.config.ts" <<'EOF'
import { defineConfig, devices } from '@playwright/test';

// Adresse de l'application testée (à adapter au client).
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
EOF
    cat > "${dir}/tests/exemple.spec.ts" <<'EOF'
import { test, expect } from '@playwright/test';

// Test d'exemple : la page d'accueil répond et affiche un titre.
test("la page d'accueil s'affiche", async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/.+/);
});
EOF
    printf 'node_modules/\nreports/\ntest-results/\n.env\n' > "${dir}/.gitignore"
    ok "projet créé dans ${dir}"
  fi
}

if [[ -n "${NEW_PROJECT_DIR}" ]]; then
  PROJECT_DIR="$(mkdir -p "${NEW_PROJECT_DIR}" && cd "${NEW_PROJECT_DIR}" && pwd)"
  creer_nouveau_projet "${PROJECT_DIR}"
elif [[ -f "${EXAMPLE_DIR}/package.json" ]]; then
  PROJECT_DIR="${EXAMPLE_DIR}"
  ok "projet exemple du dépôt : ${PROJECT_DIR}"
else
  PROJECT_DIR="${HOME}/playwright-exemple"
  alerte "projet du dépôt introuvable : création d'un projet minimal dans ${PROJECT_DIR}"
  creer_nouveau_projet "${PROJECT_DIR}"
fi

cd "${PROJECT_DIR}"
if [[ -f package-lock.json ]]; then
  npm ci --no-audit --no-fund --loglevel=error
else
  npm install --no-audit --no-fund --loglevel=error
fi
ok "dépendances npm installées ($(npx --no-install playwright --version))"

# ---------------------------------------------------------------- 5. navigateurs
etape "5/6 Navigateurs Playwright (${BROWSERS}) et dépendances système"
# --with-deps installe aussi les bibliothèques système (polices, libnss…) via apt.
# shellcheck disable=SC2086
if [[ -n "${SUDO}" ]]; then
  # install-deps a besoin de root ; le téléchargement des navigateurs reste dans le $HOME de l'utilisateur.
  $SUDO env "PATH=${PATH}" npx --no-install playwright install-deps ${BROWSERS} >/dev/null
  npx --no-install playwright install ${BROWSERS}
else
  npx --no-install playwright install --with-deps ${BROWSERS}
fi
ok "navigateurs installés"

# ---------------------------------------------------------------- 6. vérification
etape "6/6 Vérification"
ok "Node.js $(node -v), $(npx --no-install playwright --version)"
if curl -fsS --max-time 5 "${JUICE_SHOP_URL}/rest/admin/application-version" >/dev/null 2>&1 && [[ "${PROJECT_DIR}" == "${EXAMPLE_DIR}" ]]; then
  ok "Juice Shop répond sur ${JUICE_SHOP_URL} : lancement des tests de fumée"
  if JUICE_SHOP_URL="${JUICE_SHOP_URL}" npx --no-install playwright test --grep @smoke --reporter=list; then
    ok "tests de fumée OK"
  else
    alerte "des tests de fumée échouent : voir npm run report"
  fi
else
  alerte "aucun test lancé (application cible non joignable ou projet neuf)."
  printf "     Pour démarrer Juice Shop : cd %s/targets/juice-shop && docker compose up -d\n" "${REPO_ROOT}"
fi

printf "\n%bInstallation terminée.%b\n" "${c_vert}" "${c_fin}"
printf "  Projet      : %s\n" "${PROJECT_DIR}"
printf "  Lancer      : cd %s && npm test\n" "${PROJECT_DIR}"
printf "  Mode visuel : npx playwright test --ui\n"
printf "  Rapport     : npm run report\n"
