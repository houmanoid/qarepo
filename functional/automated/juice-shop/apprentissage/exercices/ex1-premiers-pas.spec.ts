import { test, expect } from '@playwright/test';

// EXERCICE 1 — Premiers pas : sélecteurs et assertions (scénario SC-02)
// Consignes : docs/prise-en-main-playwright.md, exercice 1. Solution : ../solutions/
// Lancer : npm run ex -- ex1        (ou en mode visuel : npm run ex:ui)

test.beforeEach(async ({ context, baseURL }) => {
  // Ferme la bannière de bienvenue et le bandeau cookies (sinon ils masquent la page).
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

// Retirez « .fixme » pour activer le test.
test.fixme('Ex1 : connexion refusée avec un mot de passe erroné', async ({ page }) => {
  await page.goto('/#/login');

  // TODO 1 : avec « npx playwright codegen », récupérez les sélecteurs du champ email,
  //          du champ mot de passe et du bouton « Log in ». Préférez getByRole / getByLabel.
  // TODO 2 : vérifiez que le bouton est désactivé tant que rien n'est saisi (toBeDisabled).
  // TODO 3 : saisissez inconnu.ex1@example.com / MauvaisMotDePasse1! puis cliquez.
  // TODO 4 : vérifiez le message « Invalid email or password. » et que l'URL contient #/login.
  expect(page).toBeTruthy(); // à remplacer par vos assertions
});
