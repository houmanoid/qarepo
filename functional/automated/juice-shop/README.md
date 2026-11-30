# Tests automatisés Juice Shop (Playwright)

Premiers tests fonctionnels automatisés du toolkit, écrits avec [Playwright](https://playwright.dev/) et exécutés contre l'instance locale d'OWASP Juice Shop (`targets/juice-shop/`).

## Contenu

| Fichier | Rôle |
|---|---|
| `tests/smoke.spec.ts` | Tests de fumée : API disponible, catalogue affiché, recherche produit, refus d'une connexion invalide |
| `playwright.config.ts` | Configuration (adresse cible, navigateur, rapports) |

## Lancer les tests

1. Démarrer Juice Shop (voir `targets/juice-shop/README.md`) :

   ```bash
   cd targets/juice-shop && docker compose up -d
   ```

2. Installer les dépendances et le navigateur (une seule fois) :

   ```bash
   cd functional/automated/juice-shop
   npm install
   npx playwright install chromium
   ```

3. Exécuter les tests :

   ```bash
   npm test                 # mode headless
   npm run test:headed      # navigateur visible
   npm run report           # ouvre le rapport HTML (reports/html)
   ```

Pour viser une autre adresse que `http://localhost:3000` :

```bash
JUICE_SHOP_URL=http://localhost:3001 npm test
```

## Résultat attendu

```
4 passed
```

En cas d'échec, le rapport HTML contient une capture d'écran et une trace Playwright de chaque test en erreur.
