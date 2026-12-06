import { test as base, expect, type Page, type APIRequestContext } from '@playwright/test';

/**
 * Socle commun des tests de scénarios Juice Shop.
 *
 * - masque la bannière de bienvenue et le bandeau cookies ;
 * - fournit un client de test « jetable » créé par API (données uniques par test) ;
 * - expose des actions métier réutilisables (connexion, ajout au panier…).
 *
 * Toutes les données sont fictives (domaine example.com).
 */

export type Customer = { email: string; password: string; securityAnswer: string };

/** Génère un client fictif unique : chaque test a ses propres données. */
export function fakeCustomer(prefix = 'client'): Customer {
  const id = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { email: `${prefix}.${id}@example.com`, password: 'Qa#Demo2026', securityAnswer: 'Lyon' };
}

/** Crée le compte par l'API REST (plus rapide et plus stable que par l'écran). */
export async function createCustomerByApi(request: APIRequestContext, customer = fakeCustomer()): Promise<Customer> {
  const response = await request.post('/api/Users', {
    data: {
      email: customer.email,
      password: customer.password,
      passwordRepeat: customer.password,
      securityQuestion: { id: 2 },
      securityAnswer: customer.securityAnswer,
    },
  });
  expect(response.ok(), `création du client ${customer.email}`).toBeTruthy();
  return customer;
}

/** Connexion par l'écran Login. */
export async function login(page: Page, customer: Customer) {
  await page.goto('/#/login');
  await page.locator('#email').fill(customer.email);
  await page.locator('#password').fill(customer.password);
  await page.locator('#loginButton').click();
  await expect(page).toHaveURL(/#\/search/);
}

/** Recherche un produit par le champ de recherche de la barre d'outils. */
export async function search(page: Page, term: string) {
  const input = page.locator('#searchQuery input');
  // La loupe ouvre/ferme le champ : on ne clique que s'il est fermé.
  if (!(await input.isEditable())) await page.locator('#searchQuery').click();
  await input.fill(term);
  await input.press('Enter');
  await expect(page).toHaveURL(new RegExp(`#/search\\?q=${encodeURIComponent(term)}`));
}

/** Ajoute au panier la fiche produit dont le nom est donné (depuis la liste affichée). */
export async function addToBasket(page: Page, productName: string) {
  const card = page.locator('mat-card').filter({ hasText: productName });
  await card.getByRole('button', { name: 'Add to Basket' }).click();
  await expect(page.getByText(`Placed ${productName} into basket.`).or(
    page.getByText(`Added another ${productName} to basket.`),
  ).first()).toBeVisible();
}

/** Compteur d'articles affiché sur l'icône panier. */
export function basketBadge(page: Page) {
  return page.getByRole('button', { name: 'Show the shopping cart' });
}

type Fixtures = { customer: Customer };

export const test = base.extend<Fixtures>({
  page: async ({ page, context, baseURL }, use) => {
    const url = baseURL ?? 'http://localhost:3000';
    await context.addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url },
      { name: 'cookieconsent_status', value: 'dismiss', url },
    ]);
    await use(page);
  },
  // Un client neuf, créé par API, pour chaque test qui le demande.
  customer: async ({ request }, use) => {
    await use(await createCustomerByApi(request));
  },
});

export { expect };
