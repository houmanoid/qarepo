import { test, expect } from '@playwright/test';

// EXERCICE 3 — API + UI : préparer par l'API, agir par l'écran, vérifier le réseau (SC-05)
// Solution de référence. Voir docs/prise-en-main-playwright.md, exercice 3.

test('Ex3 : ajout au panier, contrôlé à l’écran et dans le trafic réseau', async ({ page, request, context, baseURL }) => {
  const email = `ex3.${Date.now()}@example.com`;
  const motDePasse = 'Qa#Demo2026';

  // 1. Préconditions par l'API (sans navigateur) : création du compte et connexion.
  const inscription = await request.post('/api/Users', {
    data: { email, password: motDePasse, passwordRepeat: motDePasse, securityQuestion: { id: 2 }, securityAnswer: 'Lyon' },
  });
  expect(inscription.status()).toBe(201);

  const connexion = await request.post('/rest/user/login', { data: { email, password: motDePasse } });
  expect(connexion.ok()).toBeTruthy();
  const { authentication } = await connexion.json();

  // 2. On injecte la session dans le navigateur : pas besoin de repasser par l'écran Login.
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
    { name: 'token', value: authentication.token, url: baseURL! },
  ]);
  await page.addInitScript(({ token, bid }) => {
    localStorage.setItem('token', token);
    sessionStorage.setItem('bid', String(bid));
  }, authentication);

  await page.goto('/#/search?q=apple');
  await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText('0');

  // 3. Action à l'écran, en écoutant la requête réseau qu'elle déclenche.
  const reponsePanier = page.waitForResponse(
    (r) => r.url().includes('/api/BasketItems') && r.request().method() === 'POST',
  );
  await page.locator('mat-card').filter({ hasText: 'Apple Juice (1000ml)' })
    .getByRole('button', { name: 'Add to Basket' }).click();
  const reponse = await reponsePanier;

  // 4. Vérifications côté réseau…
  expect(reponse.status()).toBe(200);
  const corps = await reponse.json();
  expect(String(corps.data.BasketId)).toBe(String(authentication.bid)); // le panier du client connecté
  expect(corps.data.quantity).toBe(1);

  // …côté écran…
  await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText('1');

  // …et côté serveur, directement par l'API.
  const panier = await request.get(`/rest/basket/${authentication.bid}`, {
    headers: { Authorization: `Bearer ${authentication.token}` },
  });
  const { data } = await panier.json();
  expect(data.Products.map((p: { name: string }) => p.name)).toEqual(['Apple Juice (1000ml)']);
});
