import { test, expect, login, search } from '../support/fixtures';

// SC-07 — Publication d'un avis sur un produit
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-07-avis-produit.md
test('SC-07 publication d’un avis produit', { tag: ['@P2'] }, async ({ page, customer }) => {
  const reviewText = `Avis de test SC-07 ${Date.now()}`;
  await login(page, customer);
  await search(page, 'banana');

  const dialog = page.getByRole('dialog');

  await test.step('Ouvrir la fiche produit', async () => {
    await page.locator('mat-card').filter({ hasText: 'Banana Juice (1000ml)' }).locator('img').click();
    await expect(dialog.getByRole('heading', { name: 'Banana Juice (1000ml)' })).toBeVisible();
  });

  await test.step('Rédiger et envoyer un avis', async () => {
    await expect(dialog.locator('#submitButton')).toBeDisabled();
    await dialog.getByLabel('Text field to review a product').fill(reviewText);
    await dialog.locator('#submitButton').click();
    await expect(page.getByText('You review has been saved.')).toBeVisible();
  });

  await test.step("L'avis apparaît sous la fiche avec l'auteur", async () => {
    await dialog.getByText(/Reviews/).click();
    const review = dialog.locator('.review-text, mat-expansion-panel').filter({ hasText: reviewText }).first();
    await expect(review).toBeVisible();
    await expect(review).toContainText(customer.email);
  });
});
