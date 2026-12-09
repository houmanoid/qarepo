import { test, expect } from '@playwright/test';

// EXERCICE 4 — Simuler le serveur et comparer des captures (recherche, SC-03)
// Solution de référence. Voir docs/prise-en-main-playwright.md, exercice 4.

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

test('Ex4a : catalogue simulé (le serveur renvoie ce que l’on veut)', async ({ page }) => {
  // On remplace la réponse du serveur par un catalogue fabriqué : utile pour tester
  // un cas rare (produit très cher, nom très long…) sans toucher à la base.
  await page.route('**/rest/products/search*', (route) =>
    route.fulfill({
      json: {
        status: 'success',
        data: [{
          id: 999, name: 'Produit fictif au nom volontairement très long pour tester la mise en page',
          description: 'Produit simulé par Playwright', price: 12345.67, deluxePrice: 12345.67,
          image: 'apple_juice.jpg',
        }],
      },
    }),
  );
  await page.goto('/#/search');
  await expect(page.getByText('Produit fictif au nom volontairement très long')).toBeVisible();
  await expect(page.getByText('12345.67¤')).toBeVisible();
});

test('Ex4b : panne serveur simulée (erreur 500)', async ({ page }) => {
  await page.route('**/rest/products/search*', (route) =>
    route.fulfill({ status: 500, json: { error: 'Panne simulée' } }),
  );
  await page.goto('/#/search');
  // Constat à noter dans le bilan : Juice Shop n'affiche AUCUN message d'erreur,
  // la liste reste simplement vide. Un test « fonctionnel » ne l'aurait jamais vu.
  await expect(page.locator('mat-grid-tile')).toHaveCount(0);
});

test('Ex4c : non-régression visuelle de l’écran de connexion', async ({ page }) => {
  await page.goto('/#/login');
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  // 1er lancement : la capture de référence est créée (le test échoue une fois, c'est normal).
  // Lancements suivants : toute différence de plus de 1 % des pixels fait échouer le test.
  await expect(page.locator('mat-card').first()).toHaveScreenshot('ecran-login.png', { maxDiffPixelRatio: 0.01 });
});
