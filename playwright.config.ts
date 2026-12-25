import { defineConfig } from '@playwright/test';
const a = Number(process.env.PORT_A || 41791);
const b = Number(process.env.PORT_B || 41792);
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    launchOptions: process.env.CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {},
    headless: true
  },
  webServer: {
    command: 'node server.mjs',
    url: 'http://127.0.0.1:' + a,
    env: { PORT_A: String(a), PORT_B: String(b) },
    reuseExistingServer: false,
    timeout: 10000
  }
});
