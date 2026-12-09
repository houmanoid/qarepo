import { test, expect } from '@playwright/test';

// EXERCICE 3 — API + UI : préparer par l'API, agir par l'écran, vérifier le réseau (SC-05)
// Consignes : docs/prise-en-main-playwright.md, exercice 3. Solution : ../solutions/

test.fixme('Ex3 : ajout au panier, contrôlé à l’écran et dans le trafic réseau', async ({ page, request, context, baseURL }) => {
  const email = `ex3.${Date.now()}@example.com`;
  const motDePasse = 'Qa#Demo2026';

  // TODO 1 : créez le compte avec request.post('/api/Users', { data: {...} })
  //          (champs : email, password, passwordRepeat, securityQuestion: { id: 2 }, securityAnswer)
  //          et vérifiez le code retour 201.
  // TODO 2 : connectez-vous avec request.post('/rest/user/login', ...) et récupérez
  //          authentication.token et authentication.bid dans la réponse JSON.
  // TODO 3 : injectez la session dans le navigateur : cookie « token » (context.addCookies)
  //          + localStorage.token et sessionStorage.bid (page.addInitScript).
  //          Pensez aussi aux cookies welcomebanner_status / cookieconsent_status.
  // TODO 4 : ouvrez /#/search?q=apple, préparez page.waitForResponse sur POST /api/BasketItems,
  //          cliquez « Add to Basket » sur Apple Juice (1000ml), attendez la réponse.
  // TODO 5 : vérifiez le statut 200 et la quantité dans la réponse, le compteur du panier
  //          à l'écran, puis le contenu du panier par l'API GET /rest/basket/<bid>.
  expect(page && request && context && baseURL && email && motDePasse).toBeTruthy(); // à remplacer
});
