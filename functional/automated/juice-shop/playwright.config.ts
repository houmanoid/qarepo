import { defineConfig, devices } from '@playwright/test';

// Adresse de Juice Shop. Par défaut : l'instance Docker locale de targets/juice-shop.
// 127.0.0.1 plutôt que localhost : sous Windows, localhost peut viser l'IPv6 (::1)
// alors que le conteneur n'écoute que sur 127.0.0.1.
const baseURL = process.env.JUICE_SHOP_URL ?? 'http://127.0.0.1:3000';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
