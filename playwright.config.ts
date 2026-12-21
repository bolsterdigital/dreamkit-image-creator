import { defineConfig } from '@playwright/test';
import { app } from './e2e/support.ts';

const analytics = process.env.E2E_ANALYTICS === '1';
// The browser tests use the production build, as it ships in the image.
export default defineConfig({
  testDir: './e2e',
  ...(analytics ? { testMatch: 'analytics.spec.ts' } : {}),
  workers: 1,
  use: {
    baseURL: analytics ? 'https://beeldmaker.dreamkit.eu' : app,
    ignoreHTTPSErrors: true,
  },
  webServer: {
    command: 'npm run build && node e2e/serve.ts node build',
    env: { PORT: '4289', E2E_COLLECTOR: '1' },
    url: app + '/health',
    ignoreHTTPSErrors: true,
    timeout: 120_000,
    // SIGTERM, so e2e/serve.ts can drop its database; without it Playwright sends SIGKILL.
    gracefulShutdown: { signal: 'SIGTERM', timeout: 20_000 },
  },
});
