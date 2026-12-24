import { defineConfig } from '@playwright/test';

// Edge уже є у Windows, тож окремий браузер завантажувати не треба.
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: [['line']],
  use: { baseURL: 'http://localhost:4173/', channel: process.env.CI ? undefined : 'msedge', permissions: ['clipboard-read', 'clipboard-write'] },
  webServer: { command: 'npm run -s build && npm run -s preview', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
