import { test, expect, search } from '../support/fixtures';

// SC-03 — Recherche de produits (résultat trouvé / aucun résultat)
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-03-recherche-produits.md
test('SC-03 recherche de produits', { tag: ['@P1', '@smoke'] }, async ({ page }) => {
  await page.goto('/');

  await test.step('Un terme existant renvoie uniquement les produits correspondants', async () => {
    await search(page, 'apple');
    const products = page.locator('mat-grid-tile'); // une tuile par produit
    await expect(products).toHaveCount(2);
    await expect(page.getByText('Apple Juice (1000ml)')).toBeVisible();
    await expect(page.getByText('Apple Pomace')).toBeVisible();
  });

  await test.step('Un terme inexistant affiche un message « aucun résultat »', async () => {
    await search(page, 'produitinexistant');
    await expect(page.getByText('No results found')).toBeVisible();
    await expect(page.locator('mat-grid-tile')).toHaveCount(0);
    await expect(page.getByText('0 of 0')).toBeVisible();
  });
});
