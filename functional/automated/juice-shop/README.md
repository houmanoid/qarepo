# Tests automatisés Juice Shop (Playwright)

Premiers tests fonctionnels automatisés du toolkit, écrits avec [Playwright](https://playwright.dev/) et exécutés contre l'instance locale d'OWASP Juice Shop (`targets/juice-shop/`).

## Contenu

| Fichier | Rôle |
|---|---|
| `tests/smoke.spec.ts` | Tests de fumée : API disponible, catalogue affiché, recherche produit, refus d'une connexion invalide |
| `tests/scenarios/scXX-*.spec.ts` | Les 10 scénarios de `functional/manual/scenarios/juice-shop/`, un fichier par scénario |
| `tests/support/fixtures.ts` | Socle commun : bannières masquées, client fictif créé par API, actions métier (connexion, recherche, panier) |
| `tests/support/checkout.ts` | Étapes du tunnel de commande (adresse, livraison, carte) partagées par SC-09 et SC-10 |
| `playwright.config.ts` | Configuration (adresse cible, navigateur, rapports) |
| `apprentissage/` + `playwright.apprentissage.config.ts` | 4 exercices de prise en main et leurs solutions (voir `docs/prise-en-main-playwright.md`) : `npm run ex`, `npm run ex:ui`, `npm run ex:solutions` |

## Lancer les tests

1. Démarrer Juice Shop (voir `targets/juice-shop/README.md`) :

   ```bash
   cd targets/juice-shop && docker compose up -d
   ```

2. Installer les dépendances et le navigateur (une seule fois), au choix :

   ```bash
   ./scripts/installer-playwright.sh            # depuis la racine du dépôt, tout-en-un (voir docs/playwright-deploiement.md)
   # ou, si Node.js est déjà installé :
   cd functional/automated/juice-shop && npm ci && npx playwright install chromium
   ```

3. Exécuter les tests :

   ```bash
   npm test                 # toute la suite, mode headless
   npm run test:smoke       # tests de fumée (@smoke)
   npm run test:scenarios   # les 10 scénarios
   npm run test:p1          # scénarios prioritaires (@P1)
   npm run test:headed      # navigateur visible
   npm run test:ui          # mode interactif
   npm run report           # ouvre le rapport HTML (reports/html)
   ```

Pour viser une autre adresse que `http://127.0.0.1:3000` :

```bash
JUICE_SHOP_URL=http://localhost:3001 npm test
```

## Résultat attendu

```
14 passed
```

Une anomalie connue de Juice Shop (ANO-01, arrondi du total panier) est tracée en annotation dans le rapport de SC-10 sans faire échouer le test : voir `docs/methode-automatisation.md`, section 7.

En cas d'échec, le rapport HTML contient une capture d'écran et une trace Playwright de chaque test en erreur.
