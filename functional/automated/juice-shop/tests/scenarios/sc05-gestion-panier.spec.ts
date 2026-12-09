import { test, expect, login, search, addToBasket, basketBadge } from '../support/fixtures';

// SC-05 — Gestion du panier (ajout, quantités, suppression, total)
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-05-gestion-panier.md
test('SC-05 gestion du panier', { tag: ['@P1'] }, async ({ page, customer }) => {
  await login(page, customer);

  await test.step('Ajouter deux produits différents', async () => {
    await search(page, 'apple juice');
    await addToBasket(page, 'Apple Juice (1000ml)');
    await search(page, 'banana');
    await addToBasket(page, 'Banana Juice (1000ml)');
    await expect(basketBadge(page)).toContainText('2');
  });

  const row = (name: string) => page.locator('mat-row').filter({ hasText: name });

  await test.step('Le panier liste les produits et le total', async () => {
    await basketBadge(page).click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.locator('mat-row')).toHaveCount(2);
    await expect(page.locator('#price')).toContainText('Total Price: 3.98¤');
  });

  await test.step('Augmenter puis diminuer une quantité met le total à jour', async () => {
    await row('Apple Juice').getByRole('button').nth(1).click(); // « + »
    await expect(row('Apple Juice')).toContainText(/\b2\b/);
    await expect(page.locator('#price')).toContainText('Total Price: 5.97¤');
    await row('Apple Juice').getByRole('button').nth(0).click(); // « − »
    await expect(page.locator('#price')).toContainText('Total Price: 3.98¤');
  });

  await test.step('Supprimer une ligne retire le produit du panier', async () => {
    await row('Banana Juice').getByRole('button').last().click(); // corbeille
    await expect(page.locator('mat-row')).toHaveCount(1);
    await expect(page.locator('#price')).toContainText('Total Price: 1.99¤');
    await expect(basketBadge(page)).toContainText('1');
  });
});
