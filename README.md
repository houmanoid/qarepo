# QA Toolkit

Boîte à outils QA basée sur Claude Code : skills, agents et outils pour accélérer les tests **fonctionnels** (manuels et automatisés) et **techniques** (performance et sécurité), proposée comme service aux entreprises.

## Structure

| Dossier | Contenu |
|---|---|
| `.claude/skills/` | Skills Claude Code (un dossier par skill avec un `SKILL.md`) |
| `.claude/agents/` | Agents Claude Code spécialisés (un fichier `.md` par agent) |
| `functional/manual/` | Plans de test, cas de test, check-lists, modèles de rapports |
| `functional/automated/` | Frameworks et exemples d'automatisation (UI, API) |
| `performance/` | Scénarios et scripts de tests de charge (k6, JMeter, Gatling…) |
| `security/` | Check-lists OWASP, configurations de scans (ZAP, Trivy…), rapports |
| `docs/` | Offre de service, méthodologie, guides clients |
| `scripts/` | Scripts d'installation (ex. `installer-playwright.sh`) |
| `targets/` | Applications cibles de démonstration lancées en local (ex. `juice-shop/`) |

## Utilisation avec Claude Code

1. Cloner le dépôt et ouvrir Claude Code à la racine.
2. Les skills de `.claude/skills/` et les agents de `.claude/agents/` sont chargés automatiquement.
3. Lire `CLAUDE.md` pour les conventions du projet.

## Démarrage rapide avec Juice Shop

OWASP Juice Shop sert d'application cible fil rouge. Voir `targets/juice-shop/README.md` pour la lancer avec Docker, puis `functional/automated/juice-shop/README.md` pour exécuter les tests Playwright.

| Besoin | Document |
|---|---|
| Installer Playwright sous Linux (un seul script) | `docs/playwright-deploiement.md` |
| 10 scénarios de test, du login au parcours complet | `functional/manual/scenarios/juice-shop/` |
| Découvrir Playwright en 4 exercices guidés | `docs/prise-en-main-playwright.md` |
| Démarche pour automatiser un scénario | `docs/methode-automatisation.md` |

Sous Windows, `scripts/installer-windows.ps1` installe tout le poste (WSL2, Docker Desktop, Node.js, Claude Code), lance Juice Shop et les tests de fumée : voir `docs/installation-windows.md`.

## Feuille de route

- [ ] Skills : plan de test, génération de cas de test, rapport de campagne
- [ ] Agents : testeur fonctionnel, ingénieur performance, auditeur sécurité
- [ ] Modèles de livrables clients
- [ ] Offre commerciale (`docs/`)
