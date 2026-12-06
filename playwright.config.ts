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
  // Build riêng có dữ liệu fixture của test (tests/fixtures/noi-dung) vào dist-e2e/, rồi chạy preview.
  webServer: {
    command: `NOI_DUNG_THU=1 npx astro build && NOI_DUNG_THU=1 npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/math/`,
    // Không dùng lại server có sẵn: server cũ có thể phục vụ bản build không có fixture.
    reuseExistingServer: false,
    // gồm cả bước build (~20 giây khi máy rảnh, vài phút khi máy tải nặng)
    timeout: 600_000,
  },
});
