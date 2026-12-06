import { test, expect, fakeCustomer } from '../support/fixtures';

// SC-04 — Inscription d'un nouveau client
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-04-inscription.md
test('SC-04 inscription d’un nouveau client', { tag: ['@P1'] }, async ({ page }) => {
  const newCustomer = fakeCustomer('inscription');
  await page.goto('/#/register');

  await test.step('Les règles du formulaire bloquent une saisie invalide', async () => {
    await page.locator('#emailControl').fill('pas-un-email');
    await page.locator('#passwordControl').fill('abc');
    await page.locator('#repeatPasswordControl').fill('abd');
    await page.locator('#securityAnswerControl').click();
    await expect(page.getByText('Email address is not valid.')).toBeVisible();
    await expect(page.getByText('Password must be 5-40 characters long.')).toBeVisible();
    await expect(page.getByText('Passwords do not match')).toBeVisible();
    await expect(page.locator('#registerButton')).toBeDisabled();
  });

  await test.step('Une saisie valide crée le compte', async () => {
    await page.locator('#emailControl').fill(newCustomer.email);
    await page.locator('#passwordControl').fill(newCustomer.password);
    await page.locator('#repeatPasswordControl').fill(newCustomer.password);
    await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
    await page.getByRole('option', { name: 'Mother\'s maiden name?' }).click();
    await page.locator('#securityAnswerControl').fill(newCustomer.securityAnswer);
    await page.locator('#registerButton').click();
    await expect(page.getByText('Registration completed successfully. You can now log in.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
  });

  await test.step('Le nouveau compte permet de se connecter', async () => {
    await page.locator('#email').fill(newCustomer.email);
    await page.locator('#password').fill(newCustomer.password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);
  });

  await test.step('Le même email ne peut pas être réutilisé', async () => {
    await page.locator('#navbarAccount').click();
    await page.locator('#navbarLogoutButton').click();
    await page.goto('/#/register');
    await page.locator('#emailControl').fill(newCustomer.email);
    await page.locator('#passwordControl').fill(newCustomer.password);
    await page.locator('#repeatPasswordControl').fill(newCustomer.password);
    await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
    await page.getByRole('option', { name: 'Mother\'s maiden name?' }).click();
    await page.locator('#securityAnswerControl').fill(newCustomer.securityAnswer);
    await page.locator('#registerButton').click();
    await expect(page.getByText('Email must be unique')).toBeVisible();
  });
});
