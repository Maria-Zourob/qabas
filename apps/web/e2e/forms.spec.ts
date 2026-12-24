import { expect, test } from "@playwright/test";
import { trackErrors } from "./helpers";

test.describe("النماذج", () => {
  test("تواصل معنا: أخطاء واضحة ثم إرسال ناجح @mobile", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/contact?as=partner#message");
    await expect(page.getByLabel("مؤسسة أو شريك")).toBeChecked();

    await page.getByRole("button", { name: "أرسل الرسالة" }).click();
    await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();

    await page.locator("#name").fill("جمعية الياسر");
    await page.locator("#reach").fill("0599123456");
    await page.locator("#msg").fill("نحب نستضيف البرنامج في مركزنا.");
    await page.getByRole("button", { name: "أرسل الرسالة" }).click();
    await expect(page.getByText("وصلت رسالتك")).toBeVisible();
    errors.expectNone();
  });

  test("تسجيل الاهتمام بالبرنامج الأول @mobile", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/programs/first/register");
    await page.locator("#studentName").fill("يوسف خالد");
    await page.getByLabel("الصف الثامن").check({ force: true });
    await page.locator("#area").selectOption({ index: 1 });
    await page.locator("#guardianName").fill("خالد أحمد");
    await page.locator("#guardianPhone").fill("0599123456");
    await page.getByLabel(/^نعم/).first().check({ force: true });
    await page.locator("#consent").check();
    await page.getByRole("button", { name: "سجّل الاهتمام" }).click();
    await expect(page.getByText("سجّلنا اهتمامك")).toBeVisible();
    errors.expectNone();
  });

  test("الـ API يرفض البيانات الناقصة ويقبل السليمة", async ({ request }) => {
    const ip = `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
    const bad = await request.post("/api/forms", {
      data: { type: "message", data: { who: "other", name: "x" } },
      headers: { "x-forwarded-for": ip },
    });
    expect(bad.status()).toBe(400);
    const ok = await request.post("/api/forms", {
      data: { type: "message", data: { who: "other", name: "اختبار", reach: "test@example.com", body: "رسالة اختبار من CI", website: "" } },
      headers: { "x-forwarded-for": ip },
    });
    expect(ok.status()).toBe(200);
    expect(await ok.json()).toMatchObject({ ok: true, mode: "dev" });
  });
});
