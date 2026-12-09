import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Configuration des exercices de prise en main (docs/prise-en-main-playwright.md).
// Reprend la configuration principale, mais cherche les tests dans ./apprentissage
// pour que les exercices non terminés ne cassent pas `npm test`.
export default defineConfig({
  ...base,
  testDir: './apprentissage',
  // Deux projets : vos exercices (à compléter) et les solutions de référence.
  projects: [
    { name: 'exercices', testDir: './apprentissage/exercices', use: base.projects![0].use },
    { name: 'solutions', testDir: './apprentissage/solutions', use: base.projects![0].use },
  ],
  reporter: [['list'], ['html', { outputFolder: 'reports/apprentissage', open: 'never' }]],
  // Captures de référence (exercice 4) rangées à côté des exercices.
  snapshotPathTemplate: '{testDir}/__captures__/{testFilePath}/{arg}-{platform}{ext}',
});
