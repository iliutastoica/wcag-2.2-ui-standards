import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4360',
    channel: process.env.PLAYWRIGHT_CHROME === '1' ? 'chrome' : undefined,
  },
  webServer: {
    command: 'npm run preview -- --port 4360 --strictPort',
    url: 'http://127.0.0.1:4360',
    reuseExistingServer: false,
  },
});
