import { defineConfig } from '@playwright/test';

// The browser tests use the production build, as it ships in the image.
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://localhost:4289', ignoreHTTPSErrors: true },
  webServer: {
    command: 'npm run build && node e2e/serve.ts node build',
    env: { PORT: '4289' },
    url: 'http://localhost:4289/health',
  },
});
