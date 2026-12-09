import { test, expect } from '../support/fixtures';

// SC-02 — Connexion refusée et contrôles du formulaire
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-02-connexion-refusee.md
test('SC-02 connexion refusée et contrôles du formulaire', { tag: ['@P1'] }, async ({ page, customer }) => {
  await page.goto('/#/login');

  await test.step('Le bouton de connexion est inactif tant que les champs sont vides', async () => {
    await expect(page.locator('#loginButton')).toBeDisabled();
    await page.locator('#email').fill(customer.email);
    await expect(page.locator('#loginButton')).toBeDisabled();
  });

  await test.step('Un mot de passe erroné est refusé sans révéler quel champ est faux', async () => {
    await page.locator('#password').fill('MauvaisMotDePasse1!');
    await page.locator('#loginButton').click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
  });

  await test.step('Un email inconnu donne exactement le même message', async () => {
    await page.locator('#email').fill('inconnu.sc02@example.com');
    await page.locator('#password').fill(customer.password);
    await page.locator('#loginButton').click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toBeHidden();
  });
});
