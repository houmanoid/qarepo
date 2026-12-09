import { expect, type Page } from '@playwright/test';

/** Données fictives de livraison et de paiement (aucune donnée réelle). */
export const testAddress = {
  country: 'France', name: 'Client Test', mobile: '0611223344',
  zip: '33000', street: '5 avenue Imaginaire', city: 'Bordeaux',
};
// Numéro de carte de test standard (Visa de test), jamais une vraie carte.
export const testCard = { name: 'Client Test', number: '4111111111111111', month: '12', year: '2090', last4: '1111' };

/** Étape « Select an address » : crée une adresse et la sélectionne. */
export async function addAndSelectAddress(page: Page, address = testAddress) {
  await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
  await page.getByRole('button', { name: 'Add a new address' }).click();
  await page.getByPlaceholder('Please provide a country.').fill(address.country);
  await page.getByPlaceholder('Please provide a name.').fill(address.name);
  await page.getByPlaceholder('Please provide a mobile number.').fill(address.mobile);
  await page.getByPlaceholder('Please provide a ZIP code.').fill(address.zip);
  await page.getByPlaceholder('Please provide an address.').fill(address.street);
  await page.getByPlaceholder('Please provide a city.').fill(address.city);
  await page.locator('#submitButton').click();
  await page.locator('mat-row').filter({ hasText: address.name }).locator('mat-radio-button').click();
  await page.getByRole('button', { name: 'Proceed to payment selection' }).click();
}

/** Étape « Choose a delivery speed ». */
export async function chooseDelivery(page: Page, speed: 'One Day Delivery' | 'Fast Delivery' | 'Standard Delivery') {
  await expect(page.getByRole('heading', { name: 'Choose a delivery speed' })).toBeVisible();
  await page.locator('mat-row').filter({ hasText: speed }).locator('mat-radio-button').click();
  await page.getByRole('button', { name: 'Proceed to delivery method selection' }).click();
}

/** Étape « My Payment Options » : enregistre une carte et la sélectionne. */
export async function addAndSelectCard(page: Page, card = testCard) {
  await expect(page.getByRole('heading', { name: 'My Payment Options' })).toBeVisible();
  await page.getByText('Add new card').click();
  await page.getByLabel('Name').last().fill(card.name);
  await page.getByLabel('Card Number').fill(card.number);
  await page.getByLabel('Expiry Month').selectOption(card.month);
  await page.getByLabel('Expiry Year').selectOption(card.year);
  await page.locator('#submitButton').click();
  await expect(page.getByText(`Your card ending with ${card.last4} has been saved for your convenience.`)).toBeVisible();
  await page.locator('mat-row').filter({ hasText: card.last4 }).locator('mat-radio-button').click();
  await page.getByRole('button', { name: 'Proceed to review' }).click();
}
