import { expect, test } from "@playwright/test";

test.describe("رؤوس الأمان والخصوصية", () => {
  test("كل الصفحات تمنع التضمين داخل مواقع أخرى", async ({ request }) => {
    for (const path of ["/", "/contact", "/login"]) {
      const res = await request.get(path);
      expect(res.headers()["x-frame-options"], path).toBe("DENY");
      expect(res.headers()["x-content-type-options"], path).toBe("nosniff");
      expect(res.headers()["content-security-policy"], path).toContain("frame-ancestors 'none'");
      expect(res.headers()["x-powered-by"], path).toBeUndefined();
    }
  });

  test("صفحات المنصة لا تُخزَّن ولا تُفهرس", async ({ request }) => {
    const res = await request.get("/admin");
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  });

  test("ملف الإنجاز يُشارك لكن لا يُفهرس", async ({ page }) => {
    await page.goto("/portfolio/sara");
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
  });

  test("robots.txt يمنع صفحات المنصة والشهادات", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    for (const p of ["/admin", "/student", "/board", "/certificate", "/account"]) expect(txt).toContain(`Disallow: ${p}`);
  });
});
