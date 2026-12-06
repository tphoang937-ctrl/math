import { defineConfig } from '@playwright/test';

const PORT = 4329;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/math/`,
    // Trên máy: dùng Chrome đã cài (không tải trình duyệt). Trên CI: chromium của Playwright.
    channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 1280, height: 900 },
  },
  webServer: {
    command: `npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/math/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
