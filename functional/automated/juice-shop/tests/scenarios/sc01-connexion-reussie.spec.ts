import { test, expect, login } from '../support/fixtures';

// SC-01 — Connexion réussie puis déconnexion
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-01-connexion-reussie.md
test('SC-01 connexion réussie puis déconnexion', { tag: ['@P1', '@smoke'] }, async ({ page, customer }) => {
  await test.step('Se connecter avec un compte valide', async () => {
    await login(page, customer);
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toBeVisible();
  });

  await test.step("Le menu Compte affiche l'email du client", async () => {
    await page.locator('#navbarAccount').click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(customer.email);
  });

  await test.step('Se déconnecter', async () => {
    await page.locator('#navbarLogoutButton').click();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toBeHidden();
    await page.locator('#navbarAccount').click();
    await expect(page.locator('#navbarLoginButton')).toBeVisible();
  });
});
