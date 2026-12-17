import { defineConfig } from '@playwright/test';
import { app } from './e2e/support.ts';

// The browser tests use the production build, as it ships in the image.
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: app, ignoreHTTPSErrors: true },
  webServer: {
    command: 'npm run build && node e2e/serve.ts node build',
    env: { PORT: '4289' },
    url: app + '/health',
    ignoreHTTPSErrors: true,
    // SIGTERM, so e2e/serve.ts can drop its database; without it Playwright sends SIGKILL.
    gracefulShutdown: { signal: 'SIGTERM', timeout: 20_000 },
  },
});
