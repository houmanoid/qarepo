import { test, expect, login } from '../support/fixtures';

// SC-08 — Ajout d'une adresse dans le carnet d'adresses
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-08-carnet-adresses.md
test('SC-08 ajout d’une adresse dans le carnet', { tag: ['@P2'] }, async ({ page, customer }) => {
  await login(page, customer);

  await test.step('Accéder au carnet par le menu Compte', async () => {
    await page.locator('#navbarAccount').click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to saved address page' }).click();
    await expect(page.getByRole('heading', { name: 'My saved addresses' })).toBeVisible();
    await expect(page.locator('mat-row')).toHaveCount(0);
  });

  await test.step('Le formulaire refuse un envoi incomplet', async () => {
    await page.getByRole('button', { name: 'Add a new address' }).click();
    await page.getByPlaceholder('Please provide a country.').fill('France');
    await page.getByPlaceholder('Please provide a name.').fill('Client Test SC08');
    await expect(page.locator('#submitButton')).toBeDisabled();
  });

  await test.step('Une adresse complète est enregistrée', async () => {
    await page.getByPlaceholder('Please provide a mobile number.').fill('0612345678');
    await page.getByPlaceholder('Please provide a ZIP code.').fill('69001');
    await page.getByPlaceholder('Please provide an address.').fill('10 rue Fictive');
    await page.getByPlaceholder('Please provide a city.').fill('Lyon');
    await page.locator('#submitButton').click();
    await expect(page.getByText('The address at Lyon has been successfully added to your addresses.')).toBeVisible();
    await expect(page).toHaveURL(/#\/address\/saved/);
    const row = page.locator('mat-row').filter({ hasText: 'Client Test SC08' });
    await expect(row).toContainText('10 rue Fictive, Lyon');
    await expect(row).toContainText('69001');
    await expect(row).toContainText('France');
  });
});
