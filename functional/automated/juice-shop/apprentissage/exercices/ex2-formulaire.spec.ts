import { test, expect } from '@playwright/test';

// EXERCICE 2 — Formulaire riche : validations, liste déroulante, données uniques (SC-04)
// Consignes : docs/prise-en-main-playwright.md, exercice 2. Solution : ../solutions/

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
  ]);
});

test.fixme('Ex2 : inscription d’un nouveau client', async ({ page }) => {
  const email = `ex2.${Date.now()}@example.com`; // unique à chaque exécution
  const motDePasse = 'Qa#Demo2026';
  await page.goto('/#/register');

  await test.step('Les erreurs de saisie sont signalées', async () => {
    // TODO 1 : saisissez un email invalide, un mot de passe de 3 caractères et une
    //          confirmation différente, puis cliquez dans un autre champ.
    // TODO 2 : vérifiez les 3 messages d'erreur et que le bouton « Register » est désactivé.
  });

  await test.step('Une saisie valide crée le compte', async () => {
    // TODO 3 : remplissez correctement le formulaire avec email / motDePasse.
    // TODO 4 : choisissez une question de sécurité (liste Angular : rôle « combobox »,
    //          puis rôle « option »), saisissez une réponse, cliquez « Register ».
    // TODO 5 : vérifiez le message de succès et la redirection vers #/login.
  });
  expect(email && motDePasse).toBeTruthy(); // à remplacer par vos assertions
});
