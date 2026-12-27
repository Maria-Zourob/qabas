import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, trackErrors } from "./helpers";

// المنصة في الوضع التجريبي: بيانات وهمية، والتغييرات لا تُحفظ — لكن كل الواجهات والمسارات حقيقية.

test.describe("الدخول", () => {
  test("كل دور يدخل لصفحته", async ({ page }) => {
    for (const [user, url] of [
      ["maria", /\/admin$/],
      ["abdulrahman", /\/mentor$/],
      ["sara", /\/student$/],
    ] as const) {
      await page.goto("/login");
      await page.locator('input[autocomplete="username"]').fill(user);
      await page.locator('input[type="password"]').fill("12345678");
      await page.getByRole("button", { name: "دخول" }).click();
      await expect(page).toHaveURL(url);
    }
  });

  test("رسالة واضحة لاسم مستخدم بالعربي", async ({ page }) => {
    await page.goto("/login");
    await page.locator('input[autocomplete="username"]').fill("سارة");
    await page.locator('input[type="password"]').fill("12345678");
    await page.getByRole("button", { name: "دخول" }).click();
    await expect(page.locator('p[role="alert"]')).toContainText("بالحروف الإنجليزية");
  });
});

test.describe("الإدارة", () => {
  test("كل صفحات الإدارة تفتح @mobile", async ({ page }) => {
    const errors = trackErrors(page);
    for (const path of ["/admin", "/admin/applications", "/admin/messages", "/admin/students", "/admin/weeks", "/admin/certificates", "/board"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(page.locator(".pf-head h1, h1").first()).toBeVisible();
      await expectNoHorizontalScroll(page);
    }
    errors.expectNone();
  });

  test("قبول طلب ينشئ حسابًا ورسالة واتساب", async ({ page }) => {
    await page.goto("/admin/applications");
    await page.getByRole("button", { name: "قبول", exact: true }).first().click();
    await page.getByRole("button", { name: "إنشاء الحساب" }).click();
    const dialog = page.getByRole("dialog");
    // أول استدعاء لـ server action قد يكون بطيئًا حين تعمل الاختبارات بالتوازي على جهاز صغير
    await expect(dialog).toContainText("تم إنشاء حساب", { timeout: 20_000 });
    await expect(dialog).toContainText(/كلمة السر/);
    await expect(dialog.getByRole("link", { name: "إرسال على واتساب" })).toHaveAttribute("href", /wa\.me\/970/);
  });

  test("إضافة أسبوع ونشره", async ({ page }) => {
    await page.goto("/admin/weeks");
    const before = await page.locator(".wk-card").count();
    await page.getByRole("button", { name: "+ أسبوع جديد" }).click();
    await page.getByPlaceholder("التكرار").fill("أسبوع المشاريع");
    await page.getByRole("button", { name: "حفظ" }).click();
    await expect(page.locator(".wk-card")).toHaveCount(before + 1);
    const sw = page.getByRole("switch", { name: new RegExp(`نشر الأسبوع ${before + 1}`) });
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "true");
  });

  test("إصدار شهادة وفتحها", async ({ page, context }) => {
    await page.goto("/admin/certificates");
    await expect(page.locator(".b-accepted")).toHaveCount(1);
    page.once("dialog", (d) => d.accept());
    await page.locator(".pf-table").getByRole("button", { name: "إصدار" }).first().click();
    await expect(page.locator(".b-accepted")).toHaveCount(2);
    const [cert] = await Promise.all([context.waitForEvent("page"), page.getByRole("link", { name: "عرض" }).last().click()]);
    await expect(cert.getByText("شهادة صحيحة صادرة عن قبس")).toBeVisible();
    await expect(cert.locator(".ct-qr svg")).toBeVisible();
  });
});

test.describe("لوحة العمل", () => {
  test("الإدارة تقيّم تقريرًا وتعتمده", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/board");
    await page.locator('[data-card="t2"]').click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toContainText("الحضور");
    await drawer.getByRole("radio", { name: "4 من 5" }).click();
    await drawer.getByPlaceholder(/ملاحظتك للمدرب/).fill("تقرير ممتاز");
    await drawer.getByRole("button", { name: "اعتماد" }).click();
    await expect(drawer.locator(".bd-status")).toHaveText("مكتمل");
    await expect(drawer).toContainText("قيّم المهمة 4 من 5");
    await drawer.getByPlaceholder("اكتب ملاحظة…").fill("شكرًا");
    await drawer.getByRole("button", { name: "إرسال" }).click();
    await expect(drawer.locator(".bd-log .note.mine").last()).toContainText("شكرًا");
    errors.expectNone();
  });

  test("الإرجاع للتعديل يحتاج ملاحظة", async ({ page }) => {
    await page.goto("/board");
    await page.locator('[data-card="t6"]').click();
    const drawer = page.getByRole("dialog");
    await drawer.getByRole("radio", { name: "3 من 5" }).click();
    await drawer.getByRole("button", { name: "إرجاع للتعديل" }).click();
    await expect(page.locator(".bd-toast")).toContainText("اكتب للمدرب");
  });

  test("سحب بطاقة لعمود آخر", async ({ page }) => {
    await page.goto("/board");
    await page.locator('[data-card="t4"]').dragTo(page.locator(".bd-col.c-in_progress"));
    await expect(page.locator('.bd-col.c-in_progress [data-card="t4"]')).toBeVisible();
  });

  test("المدرب يكتب تقرير جلسة، ولا يقدر يعتمد", async ({ page }) => {
    await page.goto("/board?as=mentor");
    await expect(page.locator(".bd-card")).toHaveCount(7);
    await page.getByRole("button", { name: "+ تقرير جلسة" }).click();
    const ed = page.getByRole("dialog");
    await expect(ed.getByRole("checkbox")).toHaveCount(4);
    await ed.getByRole("checkbox").first().click(); // غائب
    await expect(ed).toContainText("3 من 4");
    await ed.getByLabel("ماذا أنجزنا في الجلسة؟").fill("شرحنا الدوال");
    await ed.getByRole("button", { name: "إضافة" }).click();
    await expect(page.locator(".bd-col.c-todo .bd-card")).toHaveCount(3);

    // الإفلات على رأس العمود: يبقى ظاهرًا مهما طال العمود
    await page.locator('[data-card="t3"]').dragTo(page.locator(".bd-col.c-done header"));
    await expect(page.locator(".bd-toast")).toContainText("الإدارة فقط تعتمد");
    await expect(page.locator('.bd-col.c-in_progress [data-card="t3"]')).toBeVisible();
  });

  test("اللوحة على الجوال: نقل من داخل البطاقة @mobile", async ({ page, isMobile }) => {
    test.skip(!isMobile, "للجوال فقط");
    await page.goto("/board?as=mentor");
    await expectNoHorizontalScroll(page);
    await page.locator('[data-card="t5"]').click();
    await page.getByRole("dialog").getByRole("button", { name: "قيد التنفيذ" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "إغلاق" }).click();
    await expect(page.locator('.bd-col.c-in_progress [data-card="t5"]')).toBeAttached();
  });
});

test.describe("المدرب والطالب", () => {
  test("المدرب يراجع تسليمًا", async ({ page }) => {
    await page.goto("/mentor");
    await page.getByRole("button", { name: "راجِع" }).first().click();
    await page.locator("#review textarea").fill("رائع! جرّب تضيف صوتًا.");
    await page.getByRole("button", { name: "تمت المراجعة ✓" }).click();
    await expect(page.locator("#review .pf-chips button").first()).toContainText(/\d/);
  });

  test("الطالب يسلّم مهمة الأسبوع @mobile", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/student");
    await expect(page.getByText("شهادة إتمامك جاهزة")).toBeVisible();
    await page.getByPlaceholder("النجمة الهاربة").fill("لعبتي الجديدة");
    await page.getByRole("button", { name: "سلّم المهمة" }).click();
    await expect(page.getByText("وصل تسليمك")).toBeVisible();
    await expectNoHorizontalScroll(page);
    errors.expectNone();
  });

  test("تغيير كلمة السر يتحقق من التطابق", async ({ page }) => {
    await page.goto("/account");
    const [a, b] = [page.locator('input[autocomplete="new-password"]').first(), page.locator('input[autocomplete="new-password"]').last()];
    await a.fill("abcdefgh");
    await b.fill("abcdefgX");
    await page.getByRole("button", { name: "حفظ" }).click();
    await expect(page.locator('p[role="alert"]')).toContainText("غير متطابقتين");
    await b.fill("abcdefgh");
    await page.getByRole("button", { name: "حفظ" }).click();
    await expect(page.locator('p[role="status"]')).toContainText("تم تغيير كلمة السر");
  });
});

test.describe("ملف الإنجاز", () => {
  test("الكتاب ينفتح ويتقلّب، والطباعة فيها كل الصفحات @mobile", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/portfolio/sara");
    await expect(page.locator(".fb-nav span")).toHaveText("الغلاف");
    await page.getByRole("button", { name: "الصفحة التالية" }).click();
    await expect(page.locator(".fb-nav span")).not.toHaveText("الغلاف");
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("button", { name: "مشاركة" })).toBeVisible();
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".book-page")).toHaveCount(6);
    await expect(page.locator(".fb-root")).toBeHidden();
    errors.expectNone();
  });

  test("صورة المشاركة لكل طالب", async ({ request, page }) => {
    await page.goto("/portfolio/sara");
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toContain("/portfolio/sara/opengraph-image");
    const res = await request.get(new URL(og!).pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });

  test("ملف غير موجود يرجع 404", async ({ page }) => {
    const res = await page.goto("/portfolio/no-one");
    expect(res?.status()).toBe(404);
  });
});

test("مهمة بعنوان قصير: رسالة واضحة بدل زر لا يستجيب", async ({ page }) => {
  await page.goto("/board");
  await page.getByRole("button", { name: "+ مهمة" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.locator("input").first().fill("y");
  await dlg.getByRole("button", { name: "إضافة" }).click();
  await expect(dlg.locator('[role="alert"]')).toContainText("اكتب عنوانًا");
  await dlg.locator("input").first().fill("تجهيز أمثلة");
  await dlg.getByRole("button", { name: "إضافة" }).click();
  await expect(dlg).toBeHidden();
  await expect(page.locator(".bd-card", { hasText: "تجهيز أمثلة" }).first()).toBeVisible();
});
