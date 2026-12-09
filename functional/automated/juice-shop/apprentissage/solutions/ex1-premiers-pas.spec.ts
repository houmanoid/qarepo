import { test, expect } from '@playwright/test';

// EXERCICE 1 — Premiers pas : sélecteurs et assertions (scénario SC-02)
// Solution de référence. Voir docs/prise-en-main-playwright.md, exercice 1.

test.beforeEach(async ({ context, baseURL }) => {
  // Ferme la bannière de bienvenue et le bandeau cookies (sinon ils masquent la page).
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

test('Ex1 : connexion refusée avec un mot de passe erroné', async ({ page }) => {
  await page.goto('/#/login');

  // Sélecteurs « comme un utilisateur » : rôle + nom accessible, ou libellé.
  const email = page.getByRole('textbox', { name: 'Text field for the login email' });
  const motDePasse = page.getByRole('textbox', { name: 'Text field for the login password' });
  const boutonConnexion = page.getByRole('button', { name: 'Login', exact: true });

  // Assertion « web-first » : Playwright réessaie jusqu'à ce que ce soit vrai (5 s max).
  await expect(boutonConnexion).toBeDisabled();

  await email.fill('inconnu.ex1@example.com');
  await motDePasse.fill('MauvaisMotDePasse1!');
  await expect(boutonConnexion).toBeEnabled();
  await boutonConnexion.click();

  await expect(page.getByText('Invalid email or password.')).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
});
