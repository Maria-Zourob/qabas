import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, trackErrors } from "./helpers";

// الميزات الذكية: وضع الجلسة، الإنذار المبكر، بطاقات الأهل، ملخص الأسبوع، تقرير الأثر

test.describe("وضع الجلسة @mobile", () => {
  test("حضور بلمسة، المسودة تبقى بعد إعادة التحميل، والإرسال ينشئ تقريرًا", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/mentor/session");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByRole("heading", { name: "جاهز للجلسة؟" })).toBeVisible();
    await page.getByRole("button", { name: "ابدأ الجلسة" }).click();

    await page.getByRole("button", { name: "سارة أحمد" }).click();
    await page.getByRole("button", { name: "يوسف خليل" }).click();
    await expect(page.getByRole("button", { name: "سارة أحمد" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".ss-count").first()).toContainText("2");
    await page.getByLabel("ماذا أنجزنا؟ *").fill("بنينا لعبة النجمة الهاربة");
    await expectNoHorizontalScroll(page);

    // انقطاع / إغلاق الصفحة: لا شيء يضيع
    await page.reload();
    await expect(page.getByText("رجّعنا جلستك المحفوظة")).toBeVisible();
    await expect(page.getByRole("button", { name: "يوسف خليل" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("ماذا أنجزنا؟ *")).toHaveValue("بنينا لعبة النجمة الهاربة");

    await page.getByRole("button", { name: "10 د" }).click();
    await expect(page.locator(".ss-ring")).toContainText(/0?9:5\d|10:00/);

    await page.getByRole("button", { name: "إنهاء الجلسة وإرسال التقرير" }).click();
    await expect(page.getByRole("heading", { name: "أُرسل تقرير الجلسة" })).toBeVisible();
    await expect(page.getByText("حضور 2 من 4")).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("qabas.session.draft"))).toBeNull();
    errors.expectNone();
  });

  test("لا يُرسل بدون ملخص", async ({ page }) => {
    await page.goto("/mentor/session");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole("button", { name: "ابدأ الجلسة" }).click();
    await page.getByRole("button", { name: "إنهاء الجلسة وإرسال التقرير" }).click();
    await expect(page.locator('p[role="alert"]')).toContainText("ماذا أنجزتم");
  });
});

test.describe("الإنذار المبكر وبطاقات الأهل", () => {
  test("المدرب يرى من يحتاج متابعة مع زر واتساب للأهل", async ({ page }) => {
    await page.goto("/mentor");
    const risk = page.locator("#risk");
    await expect(risk.locator(".ar-item")).toHaveCount(2);
    const layan = risk.locator(".ar-item", { hasText: "ليان منصور" });
    await expect(layan).toContainText("غياب عن آخر جلستين");
    const href = await layan.getByRole("link", { name: "تواصل مع الأهل" }).getAttribute("href");
    expect(href).toContain("wa.me/970592223334");
    expect(decodeURIComponent(href!)).toContain("نطمئن على ليان");
    // طلاب مجموعة أخرى لا يظهرون للمدرب
    await expect(risk).not.toContainText("تالا");
  });

  test("الإدارة ترى الجميع في لوحتها", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.locator("#risk .ar-item")).toHaveCount(3);
    await expect(page.locator("#risk")).toContainText("تالا النجار");
  });

  test("بطاقة الأسبوع صورة PNG، والطالب غير الموجود 404", async ({ page, request }) => {
    await page.goto("/mentor");
    await expect(page.locator("#cards .wc-item")).toHaveCount(4);
    const res = await request.get("/mentor/card/s2");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
    expect((await res.body()).length).toBeGreaterThan(20_000);
    const dl = await request.get("/mentor/card/s2?download=1");
    expect(dl.headers()["content-disposition"]).toContain("attachment");
    expect((await request.get("/mentor/card/nobody")).status()).toBe(404);
  });
});

test.describe("ملخص الأسبوع", () => {
  test("أرقام الأسبوع ونص جاهز للنشر", async ({ page }) => {
    await page.goto("/admin/digest");
    await expect(page.getByRole("heading", { name: "ملخص الأسبوع" })).toBeVisible();
    await expect(page.locator(".dg-tile").first()).toContainText("2");
    await expect(page.locator(".dg-text")).toContainText("ملخص قبس الأسبوعي");
    await page.getByRole("button", { name: "أرسله للإيميل الآن" }).click();
    await expect(page.locator(".dg-ok")).toContainText("الوضع التجريبي");
  });

  test("رابط الإرسال الآلي محمي", async ({ request }) => {
    expect((await request.get("/api/cron/weekly-digest")).status()).toBe(401);
    expect((await request.get("/api/cron/weekly-digest", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  });
});

test.describe("تقرير الأثر @mobile", () => {
  test("صفحة عامة بأرقام مجمّعة فقط", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/impact");
    await expect(page.getByRole("heading", { name: "أثرنا بالأرقام" })).toBeVisible();
    await expect(page.getByRole("note")).toContainText("أرقام توضيحية");
    await expect(page.locator(".im-num")).toHaveCount(6);
    const html = await page.content();
    expect(html).not.toContain("0592223334"); // لا أرقام أهالي
    expect(html).not.toContain("سارة أحمد"); // لا أسماء كاملة
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
    await expectNoHorizontalScroll(page);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".im-cta")).toBeHidden();
    errors.expectNone();
  });
});

test.describe("لوحة العمل الذكية", () => {
  test("الفلاتر السريعة تُحفظ في الرابط وتُمسح", async ({ page }) => {
    await page.goto("/board");
    const all = await page.locator(".bd-card").count();
    await page.getByRole("button", { name: "بانتظار المراجعة" }).click();
    await expect(page).toHaveURL(/quick=review/);
    await expect(page.locator(".bd-card")).toHaveCount(2);
    await page.reload();
    await expect(page.locator(".bd-card")).toHaveCount(2);
    await page.getByRole("button", { name: "مسح الفلاتر ×" }).click();
    await expect(page.locator(".bd-card")).toHaveCount(all);
    await expect(page).not.toHaveURL(/quick=/);
  });

  test("تقرير الشهر: مدربين وجلسات وتنزيل Excel", async ({ page }) => {
    await page.goto("/board/report?month=2026-12");
    await expect(page.getByRole("heading", { name: "تقرير الجلسات الشهري" })).toBeVisible();
    await expect(page.locator(".rp-sessions tbody tr")).toHaveCount(5);
    await expect(page.locator("table").first()).toContainText("سارة عياش");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "تنزيل Excel" }).click()]);
    expect(dl.suggestedFilename()).toBe("qabas-sessions-2026-12.csv");
    await page.goto("/board/report?month=2020-01");
    await expect(page.getByText("لا تقارير جلسات")).toBeVisible();
  });
});
