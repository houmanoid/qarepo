import { test, expect } from '@playwright/test';

// Tests de fumée (smoke tests) sur OWASP Juice Shop.
// Objectif : vérifier que l'application démarrée par targets/juice-shop répond
// et que ses parcours de base (catalogue, recherche, connexion) fonctionnent.

test.beforeEach(async ({ context, baseURL }) => {
  // Masque la bannière de bienvenue et le bandeau cookies affichés au 1er accès.
  const url = baseURL ?? 'http://localhost:3000';
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url },
    { name: 'cookieconsent_status', value: 'dismiss', url },
  ]);
});

test.describe('Juice Shop : smoke', { tag: '@smoke' }, () => {
  test("l'API répond et renvoie sa version", async ({ request }) => {
    const response = await request.get('/rest/admin/application-version');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("la page d'accueil affiche le catalogue", async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/OWASP Juice Shop/);
    await expect(page.locator('mat-card').first()).toBeVisible();
  });

  test('la recherche "apple" renvoie le jus de pomme', async ({ page }) => {
    await page.goto('/');
    await page.locator('#searchQuery').click();
    await page.locator('#searchQuery input').fill('apple');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/#\/search\?q=apple/);
    await expect(page.getByText('Apple Juice (1000ml)')).toBeVisible();
  });

  test('la connexion avec des identifiants invalides est refusée', async ({ page }) => {
    await page.goto('/#/login');
    await page.locator('#email').fill('utilisateur.inconnu@example.com');
    await page.locator('#password').fill('mauvais-mot-de-passe');
    await page.locator('#loginButton').click();

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
  });
});
