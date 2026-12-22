// اختبارات الوحدات (منطق بدون متصفح): التحقق من النماذج، أدوات الإيميل والواتساب، حدّ المحاولات…
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./apps/web", import.meta.url)) },
  },
  test: {
    include: ["packages/**/*.test.ts", "apps/web/lib/**/*.test.ts"],
    environment: "node",
  },
});
