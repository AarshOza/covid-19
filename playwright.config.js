import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  use: { baseURL: 'http://localhost:4324' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4324 --strictPort',
    url: 'http://localhost:4324',
  },
});
