import { test, expect, fakeCustomer, search, addToBasket, basketBadge } from '../support/fixtures';
import { addAndSelectAddress, chooseDelivery, addAndSelectCard } from '../support/checkout';

// SC-10 — Parcours de bout en bout d'un nouveau client
// inscription → connexion → achat multi-produits → suivi et historique → reconnexion
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-10-parcours-nouveau-client.md
test('SC-10 parcours de bout en bout d’un nouveau client', { tag: ['@P1', '@e2e'] }, async ({ page }) => {
  test.slow(); // parcours long : triple le délai par défaut
  const customer = fakeCustomer('e2e');
  let orderId = '';

  await test.step('Inscription', async () => {
    await page.goto('/#/register');
    await page.locator('#emailControl').fill(customer.email);
    await page.locator('#passwordControl').fill(customer.password);
    await page.locator('#repeatPasswordControl').fill(customer.password);
    await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
    await page.getByRole('option', { name: 'Mother\'s maiden name?' }).click();
    await page.locator('#securityAnswerControl').fill(customer.securityAnswer);
    await page.locator('#registerButton').click();
    await expect(page.getByText('Registration completed successfully. You can now log in.')).toBeVisible();
  });

  await test.step('Connexion', async () => {
    await page.locator('#email').fill(customer.email);
    await page.locator('#password').fill(customer.password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);
    await expect(basketBadge(page)).toContainText('0');
  });

  await test.step('Ajout de 2 produits (dont un en 2 exemplaires)', async () => {
    await search(page, 'apple juice');
    await addToBasket(page, 'Apple Juice (1000ml)');
    await addToBasket(page, 'Apple Juice (1000ml)');
    await search(page, 'lemon');
    await addToBasket(page, 'Lemon Juice (500ml)');
    await expect(basketBadge(page)).toContainText('3');
  });

  await test.step('Contrôle du panier', async () => {
    await basketBadge(page).click();
    await expect(page.locator('mat-row')).toHaveCount(2);
    // Total attendu : 2 × 1,99 + 2,99 = 6,97.
    // ANO-01 (connue) : Juice Shop affiche « 6.970000000000001¤ » (erreur d'arrondi
    // à l'affichage). On vérifie le montant calculé et on trace l'anomalie.
    test.info().annotations.push({ type: 'anomalie', description: 'ANO-01 : total panier affiché sans arrondi (6.970000000000001¤)' });
    const totalText = await page.locator('#price').innerText();
    const total = Number(totalText.match(/Total Price: ([\d.]+)/)?.[1]);
    expect(total).toBeCloseTo(6.97, 2);
    await page.locator('#checkoutButton').click();
  });

  await test.step('Adresse, livraison standard, carte', async () => {
    await addAndSelectAddress(page);
    await chooseDelivery(page, 'Standard Delivery');
    await addAndSelectCard(page);
  });

  await test.step('Paiement et confirmation', async () => {
    await page.getByRole('button', { name: 'Complete your purchase' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
    orderId = page.url().split('/order-completion/')[1];
    expect(orderId).toBeTruthy();
  });

  await test.step("La commande figure dans l'historique", async () => {
    await page.goto('/#/order-history');
    await expect(page.getByText(orderId)).toBeVisible();
    await expect(page.locator('mat-row').filter({ hasText: 'Lemon Juice (500ml)' })).toBeVisible();
  });

  await test.step('Le suivi de commande affiche la commande', async () => {
    await page.getByRole('button', { name: 'Track Your Order' }).first().click();
    await expect(page).toHaveURL(new RegExp(`track-result.*${orderId}`));
    await expect(page.getByText(orderId)).toBeVisible();
  });

  await test.step('Après déconnexion/reconnexion, le panier est vide et la commande conservée', async () => {
    await page.locator('#navbarAccount').click();
    await page.locator('#navbarLogoutButton').click();
    await page.goto('/#/login');
    await page.locator('#email').fill(customer.email);
    await page.locator('#password').fill(customer.password);
    await page.locator('#loginButton').click();
    await expect(basketBadge(page)).toContainText('0');
    await page.goto('/#/order-history');
    await expect(page.getByText(orderId)).toBeVisible();
  });
});
