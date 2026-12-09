import { test, expect, login, search, addToBasket, basketBadge } from '../support/fixtures';
import { addAndSelectAddress, chooseDelivery, addAndSelectCard, testAddress } from '../support/checkout';

// SC-09 — Commande complète d'un client existant (paiement par carte)
// Scénario manuel : functional/manual/scenarios/juice-shop/SC-09-commande-complete.md
test('SC-09 commande complète avec paiement par carte', { tag: ['@P1', '@e2e'] }, async ({ page, customer }) => {
  await login(page, customer);

  await test.step('Mettre un produit au panier et lancer la commande', async () => {
    await search(page, 'apple juice');
    await addToBasket(page, 'Apple Juice (1000ml)');
    await basketBadge(page).click();
    await page.locator('#checkoutButton').click();
  });

  await test.step('Adresse de livraison', async () => addAndSelectAddress(page));

  await test.step('Mode de livraison : One Day Delivery (0,99)', async () => {
    await expect(page.getByText(testAddress.street)).toBeVisible(); // récapitulatif d'adresse
    await chooseDelivery(page, 'One Day Delivery');
  });

  await test.step('Paiement par carte', async () => addAndSelectCard(page));

  await test.step('Récapitulatif : produits, livraison et total', async () => {
    await expect(page).toHaveURL(/#\/order-summary/);
    await expect(page.locator('mat-row').filter({ hasText: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(page.getByText('2.98¤').first()).toBeVisible(); // 1,99 + 0,99 de livraison
  });

  await test.step('Valider et payer', async () => {
    await page.getByRole('button', { name: 'Complete your purchase' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
    await expect(page).toHaveURL(/#\/order-completion\//);
    await expect(basketBadge(page)).toContainText('0');
  });
});
