# Déploiement technique de Playwright sous Linux

Ce guide installe un poste de test Playwright complet sous Linux avec **un seul script bash** : Node.js, Playwright, les navigateurs, leurs dépendances système et un projet exemple prêt à lancer.

Public : ingénieur QA ou consultant qui prépare son poste ou celui d'un client.

## 1. En bref

```bash
git clone https://github.com/houmanoid/qarepo.git
cd qarepo
./scripts/installer-playwright.sh
```

C'est tout. À la fin, le script affiche le dossier du projet et la commande pour lancer les tests.

## 2. Prérequis

| Élément | Exigence |
|---|---|
| Système | Ubuntu 22.04 / 24.04, Debian 12 ou dérivé (Linux Mint, Pop!_OS…), 64 bits (x86_64 ou ARM64) |
| Droits | Un compte avec `sudo` (le script installe des paquets système) |
| Réseau | Accès HTTPS à `nodejs.org`, `registry.npmjs.org` et `cdn.playwright.dev` (téléchargement des navigateurs) |
| Disque | Environ 1 Go (Node.js + Chromium) ; 2,5 Go avec les trois navigateurs |
| Facultatif | Docker, pour lancer l'application cible Juice Shop (`targets/juice-shop/`) |

Derrière un proxy d'entreprise, exporter `HTTPS_PROXY` avant de lancer le script ; si le proxy inspecte le trafic TLS, ajouter aussi `NODE_EXTRA_CA_CERTS=/chemin/vers/ca.pem`.

## 3. Ce que fait le script

`scripts/installer-playwright.sh` enchaîne 6 étapes et s'arrête à la première erreur avec un message clair. Il est **idempotent** : on peut le relancer sans risque (ce qui est déjà installé est conservé).

| Étape | Action |
|---|---|
| 1. Système | Vérifie Linux, la famille Debian/Ubuntu et les droits sudo |
| 2. Outils de base | Installe `curl`, `git`, `xz-utils`, `ca-certificates` |
| 3. Node.js | Si Node.js est absent ou antérieur à la v20 : télécharge le binaire officiel LTS depuis nodejs.org, **vérifie sa somme SHA-256**, l'installe dans `/usr/local` |
| 4. Projet | Installe les dépendances npm du projet exemple du dépôt (`functional/automated/juice-shop`), ou crée un projet neuf (option `--nouveau-projet`) |
| 5. Navigateurs | `playwright install-deps` (bibliothèques système via apt) puis `playwright install` (navigateurs dans `~/.cache/ms-playwright`) |
| 6. Vérification | Affiche les versions ; si Juice Shop répond, lance les tests de fumée `@smoke` |

## 4. Options

```bash
./scripts/installer-playwright.sh --aide                       # aide intégrée
./scripts/installer-playwright.sh                              # projet exemple du dépôt, Chromium
./scripts/installer-playwright.sh --navigateurs tous           # Chromium + Firefox + WebKit
./scripts/installer-playwright.sh --nouveau-projet ~/pw-client # projet vierge pour une mission client
NODE_MAJOR=26 ./scripts/installer-playwright.sh                # autre version LTS de Node.js
```

| Variable | Défaut | Rôle |
|---|---|---|
| `NODE_MAJOR` | `24` | Version majeure de Node.js installée si besoin |
| `PLAYWRIGHT_VERSION` | `1.63.0` | Version de `@playwright/test` dans un projet neuf |
| `JUICE_SHOP_URL` | `http://localhost:3000` | Adresse testée lors de la vérification |

Le projet neuf contient `package.json`, `playwright.config.ts` (adresse cible dans la variable `BASE_URL`, rapport HTML, traces et captures en cas d'échec), un test d'exemple et un `.gitignore`.

## 5. Installation complète pas à pas (avec Juice Shop)

```bash
# 1. Cloner le dépôt
git clone https://github.com/houmanoid/qarepo.git && cd qarepo

# 2. Démarrer l'application cible (Docker requis)
cd targets/juice-shop && docker compose up -d && cd ../..
docker compose -f targets/juice-shop/docker-compose.yml ps   # attendre "healthy"

# 3. Installer Playwright et vérifier
./scripts/installer-playwright.sh

# 4. Lancer les 10 scénarios
cd functional/automated/juice-shop
npm run test:scenarios
```

Résultat attendu à l'étape 3 : `6 passed` (tests de fumée). À l'étape 4 : `10 passed` en une trentaine de secondes.

## 6. Commandes du quotidien

Depuis `functional/automated/juice-shop/` :

| Commande | Usage |
|---|---|
| `npm test` | Toute la suite (smoke + scénarios) |
| `npm run test:smoke` | Tests de fumée, avant toute campagne |
| `npm run test:p1` | Scénarios prioritaires P1 |
| `npm run test:scenarios` | Les 10 scénarios |
| `npx playwright test tests/scenarios/sc09-commande-complete.spec.ts` | Un seul scénario |
| `npm run test:headed` | Navigateur visible |
| `npm run test:ui` | Mode interactif (pas à pas, chronologie, sélecteurs) |
| `npm run report` | Rapport HTML de la dernière exécution |
| `npx playwright show-trace test-results/<test>/trace.zip` | Rejouer la trace d'un échec |
| `npx playwright codegen http://localhost:3000` | Enregistrer des actions et générer le code |

## 7. Exécution sur un serveur sans écran (CI, nuit)

Playwright tourne en mode *headless* par défaut : aucun serveur graphique n'est nécessaire. Pour une exécution planifiée :

```bash
# crontab -e : campagne P1 chaque nuit à 2 h, rapport conservé par date
0 2 * * * cd ~/qarepo/functional/automated/juice-shop && CI=1 npm run test:p1 > ~/logs/p1-$(date +\%F).log 2>&1
```

`CI=1` active une relance automatique (`retries: 1`) pour distinguer un échec réel d'un incident ponctuel.

En intégration continue, l'image Docker officielle `mcr.microsoft.com/playwright:v1.63.0-noble` contient déjà Node.js et les navigateurs : le script n'est alors pas nécessaire.

## 8. Mise à jour

```bash
cd functional/automated/juice-shop
npm install -D @playwright/test@latest
npx playwright install chromium      # navigateurs correspondant à la nouvelle version
npm test                             # revalider la suite
```

Monter de version sur une branche dédiée et relancer toute la suite avant de fusionner.

## 9. Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `distribution non prise en charge` | Fedora, Arch, openSUSE… | Voir section 10 |
| `Host system is missing dependencies` | Bibliothèques système absentes | `sudo npx playwright install-deps chromium` |
| Téléchargement des navigateurs en échec (403, timeout) | Proxy ou pare-feu | Exporter `HTTPS_PROXY` ; faire autoriser `cdn.playwright.dev` |
| `Executable doesn't exist at ~/.cache/ms-playwright/...` | Navigateurs d'une autre version | `npx playwright install chromium` dans le dossier du projet |
| Tous les tests échouent sur `page.goto` | Application cible arrêtée | `docker compose ps` dans `targets/juice-shop/` |
| `EACCES` lors de `npm install` | Projet créé avec `sudo` | `sudo chown -R $USER <dossier du projet>` ; ne jamais lancer `npm` avec sudo |

## 10. Autres distributions

Le script cible la famille Debian/Ubuntu, la seule pour laquelle Playwright fournit l'installation automatique des dépendances système. Sur Fedora, RHEL ou Arch :

1. installer Node.js ≥ 20 avec le gestionnaire de paquets (`sudo dnf install nodejs`, `sudo pacman -S nodejs npm`) ;
2. `npm ci` dans le projet, puis `npx playwright install chromium` ;
3. installer à la main les bibliothèques manquantes signalées au premier lancement ;
4. à défaut, utiliser l'image Docker officielle Playwright (section 7).

## 11. Validation du script

Le script a été testé le 06/12/2026 :

- sur un conteneur **Ubuntu 24.04 vierge**, avec un utilisateur sudo non root : étapes 1 à 4 et installation des dépendances système réussies (Node.js installé depuis nodejs.org). Le téléchargement des navigateurs n'a pas pu y être validé, car le réseau de l'environnement de test bloquait `cdn.playwright.dev` ;
- sur un poste Ubuntu 24.04 déjà équipé de Node.js 22 : exécution complète, Node.js conservé, 6 tests de fumée verts contre Juice Shop ;
- analyse statique `shellcheck` sans avertissement.
