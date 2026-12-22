// اختبارات المتصفح (E2E): تفتح الموقع والمنصة كما يفعل المستخدم وتتأكد أن كل شيء يعمل.
// تعمل على البناء الإنتاجي في «الوضع التجريبي» (بدون مفاتيح Supabase).
// محليًا: pnpm --filter @qabas/web build && pnpm --filter @qabas/web test:e2e
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3210);

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ar",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // محليًا يمكن استخدام كروم مثبّت: CHROME_PATH=/usr/bin/google-chrome
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 860 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      // نضمن الوضع التجريبي حتى لو كانت هناك مفاتيح في البيئة
      NEXT_PUBLIC_PLATFORM_LIVE: "0",
    },
  },
});
