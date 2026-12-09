import { test, expect } from '@playwright/test';

// EXERCICE 4 — Simuler le serveur et comparer des captures (recherche, SC-03)
// Consignes : docs/prise-en-main-playwright.md, exercice 4. Solution : ../solutions/

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

test.fixme('Ex4a : catalogue simulé', async ({ page }) => {
  // TODO 1 : avec page.route('**/rest/products/search*', ...) et route.fulfill({ json: ... }),
  //          renvoyez un catalogue d'un seul produit inventé (id, name, description, price, image).
  // TODO 2 : ouvrez /#/search et vérifiez que votre produit et son prix s'affichent.
  expect(page).toBeTruthy(); // à remplacer
});

test.fixme('Ex4b : panne serveur simulée', async ({ page }) => {
  // TODO 3 : renvoyez une erreur 500 sur la même URL, ouvrez /#/search.
  //          Que montre l'application à l'utilisateur ? Écrivez l'assertion qui décrit
  //          ce comportement, et notez votre constat dans la grille de bilan.
  expect(page).toBeTruthy(); // à remplacer
});

test.fixme('Ex4c : non-régression visuelle de l’écran de connexion', async ({ page }) => {
  // TODO 4 : ouvrez /#/login, attendez le titre « Login », puis
  //          await expect(<la carte du formulaire>).toHaveScreenshot('ecran-login.png').
  // TODO 5 : lancez 2 fois (le 1er lancement crée la référence), puis modifiez la page
  //          (par ex. page.addStyleTag) pour voir l'échec et l'image de différence dans le rapport.
  expect(page).toBeTruthy(); // à remplacer
});
