import { defineConfig } from '@playwright/test';
import app from './playwright.config.ts';

const cwd = process.env.IMAGE_EDITOR_PROBE_DIR;
if (!cwd) throw new Error('Use npm run test:package');
export default defineConfig({
  ...app,
  testDir: './package-probe/tests',
  outputDir: './test-results/package-probe',
  webServer: [
    ...(Array.isArray(app.webServer) ? app.webServer : [app.webServer!]),
    {
      command: 'node build',
      cwd,
      env: { HOST: '127.0.0.1', PORT: '4295', ORIGIN: 'http://localhost:4295' },
      url: 'http://localhost:4295',
    },
  ],
  projects: ['chromium', 'firefox', 'webkit'].map((browserName) => ({
    name: browserName,
    use: { browserName: browserName as 'chromium' | 'firefox' | 'webkit' },
  })),
});
