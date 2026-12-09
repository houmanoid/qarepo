import { test, expect } from '@playwright/test';

// EXERCICE 2 — Formulaire riche : validations, liste déroulante, données uniques (SC-04)
// Solution de référence. Voir docs/prise-en-main-playwright.md, exercice 2.

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

test('Ex2 : inscription d’un nouveau client', async ({ page }) => {
  // Donnée unique à chaque exécution : le test est rejouable sans nettoyage.
  const email = `ex2.${Date.now()}@example.com`;
  const motDePasse = 'Qa#Demo2026';

  await page.goto('/#/register');

  await test.step('Les erreurs de saisie sont signalées', async () => {
    await page.getByLabel('Email address field').fill('pas-un-email');
    await page.getByLabel('Field for the password').fill('abc');
    await page.getByLabel('Field to confirm the password').fill('abd');
    await page.getByLabel('Field for the answer to the security question').click(); // quitte le champ
    await expect(page.getByText('Email address is not valid.')).toBeVisible();
    await expect(page.getByText('Password must be 5-40 characters long.')).toBeVisible();
    await expect(page.getByText('Passwords do not match')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Button to complete the registration' })).toBeDisabled();
  });

  await test.step('Une saisie valide crée le compte', async () => {
    await page.getByLabel('Email address field').fill(email);
    await page.getByLabel('Field for the password').fill(motDePasse);
    await page.getByLabel('Field to confirm the password').fill(motDePasse);
    // Liste Angular Material : on ouvre la liste, puis on choisit l'option par son texte.
    await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
    await page.getByRole('option', { name: "Mother's maiden name?" }).click();
    await page.getByLabel('Field for the answer to the security question').fill('Lyon');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();
    await expect(page.getByText('Registration completed successfully. You can now log in.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
  });
});
