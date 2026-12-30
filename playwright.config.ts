import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329/fmprotfolio/';
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: true,
  workers: 4,
  timeout: 60_000, // the Safari engine draws without a graphics card here, which is slow
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: url, screenshot: 'only-on-failure' },
  webServer: { command: 'npm run preview -- --port 4329 --ignore-lock', url, reuseExistingServer: false },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'safari', use: devices['Desktop Safari'] },
    { name: 'phone', use: devices['Pixel 7'] }
  ]
});
