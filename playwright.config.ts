import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PLAYWRIGHT_PORT || 5055);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  outputDir: 'test-results/playwright-artifacts',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    /* Desktop Cross-Browser Engines */
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Mobile & Tablet Device Emulation */
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      testMatch: /interactions-a11y\.spec\.ts/,
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
      testMatch: /interactions-a11y\.spec\.ts/,
    },
    {
      name: 'tablet-safari',
      use: { ...devices['iPad (gen 7)'] },
      testMatch: /interactions-a11y\.spec\.ts/,
    },
    {
      name: 'mobile-landscape',
      use: { ...devices['iPhone 14 landscape'] },
      testMatch: /interactions-a11y\.spec\.ts/,
    },
  ],

  webServer: {
    command: 'node server.js',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      PORT: String(PORT),
      NODE_ENV: 'development',
      ENABLE_DEMO_DATA: 'true',
      CLIENT_ORIGIN: BASE_URL,
    },
  },
});
