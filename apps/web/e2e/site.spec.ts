import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, PAGES, revealAll, trackErrors } from "./helpers";

test.describe("صفحات الموقع", () => {
  for (const p of PAGES) {
    test(`${p.path} تفتح بدون أخطاء @mobile`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("h1").first()).toHaveText(p.h1);
      await expect(page.locator("header").first()).toBeVisible();
      await revealAll(page);
      await expect(page.locator("footer")).toContainText("جميع الحقوق محفوظة");
      await expectNoHorizontalScroll(page);
      errors.expectNone();
    });
  }

  for (const width of [360, 768, 1024, 1920]) {
    test(`لا تمرير أفقي على عرض ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const p of PAGES) {
        await page.goto(p.path);
        await revealAll(page);
        await expectNoHorizontalScroll(page);
      }
    });
  }

  test("القائمة على الجوال تفتح وتتنقل @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "للجوال فقط");
    await page.goto("/");
    await page.getByRole("button", { name: "فتح القائمة" }).click();
    await page.getByRole("dialog", { name: "القائمة" }).getByRole("link", { name: "من نحن" }).click();
    await expect(page).toHaveURL(/\/about$/);
  });

  test("الصفحة غير الموجودة ترجع 404 بتصميم قبس", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("لم تُشعَل بعد")).toBeVisible();
  });

  test("SEO: robots وsitemap وصورة المشاركة", async ({ request, page }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Sitemap:");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/programs/first");
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
  });
});
