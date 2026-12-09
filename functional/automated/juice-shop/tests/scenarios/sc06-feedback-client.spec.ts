import { test, expect, login } from '../support/fixtures';

// SC-06 — Envoi d'un avis client (Customer Feedback) avec CAPTCHA
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-06-feedback-client.md
test('SC-06 envoi d’un avis client avec CAPTCHA', { tag: ['@P2'] }, async ({ page, customer }) => {
  await login(page, customer);
  await page.goto('/#/contact');

  await test.step("L'auteur est prérempli et le bouton est inactif tant que le formulaire est incomplet", async () => {
    await expect(page.getByLabel('Field with the name of the author')).toHaveValue(/example\.com/);
    await expect(page.locator('#submitButton')).toBeDisabled();
  });

  await test.step('Remplir commentaire, note et CAPTCHA puis envoyer', async () => {
    await page.locator('#comment').fill('Site clair, commande simple. Scénario SC-06.');
    const rating = page.getByRole('slider');
    await rating.fill('4'); // note : 4 étoiles
    await expect(page.getByText('4★')).toBeVisible();
    const captcha = (await page.locator('#captcha').innerText()).trim();
    // Le CAPTCHA est une opération arithmétique simple (ex. « 3*7+1 »).
    expect(captcha).toMatch(/^[\d+\-*]+$/);
    const result = Function(`"use strict"; return (${captcha});`)();
    await page.locator('#captchaControl').fill(String(result));
    await page.locator('#submitButton').click();
    await expect(page.getByText('Thank you for your feedback.')).toBeVisible();
  });
});
