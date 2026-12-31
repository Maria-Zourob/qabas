import { expect, test } from "@playwright/test";

test.describe("أدوات الإدارة", () => {
  test("قبول عدة طلبات مرة وحدة، وواتساب لكل ولي أمر", async ({ page }) => {
    await page.goto("/admin/applications");
    const boxes = page.locator('tbody input[type="checkbox"]');
    const before = await boxes.count();
    expect(before).toBeGreaterThan(1);
    await boxes.nth(0).check();
    await boxes.nth(1).check();
    await expect(page.getByRole("region", { name: "قبول جماعي" })).toContainText("2 محدد");
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "قبول المحددين (2)" }).click();
    const dlg = page.getByRole("dialog");
    await expect(dlg).toContainText("انعمل 2", { timeout: 20_000 });
    const wa = dlg.getByRole("link", { name: "واتساب" });
    await expect(wa).toHaveCount(2);
    expect(await wa.first().getAttribute("href")).toContain("wa.me/970");
    await expect(page.locator('tbody input[type="checkbox"]')).toHaveCount(before - 2);
  });

  test("تصدير الطلبات Excel يفتح بالعربي", async ({ page }) => {
    await page.goto("/admin/applications");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "تصدير Excel" }).click()]);
    expect(dl.suggestedFilename()).toBe("qabas-applications.csv");
  });

  test("مجموعة جديدة، نقل طالب، وكلمة سر جديدة", async ({ page }) => {
    await page.goto("/admin/students");
    await page.getByRole("button", { name: "+ مجموعة جديدة" }).click();
    const dlg = page.getByRole("dialog", { name: "مجموعة جديدة" });
    await dlg.getByLabel("اسم المجموعة").fill("مجموعة دير البلح");
    await dlg.getByLabel("المدرب").selectOption({ label: "سارة عياش" });
    await dlg.getByRole("button", { name: "حفظ" }).click();
    await expect(page.getByRole("heading", { name: /مجموعة دير البلح/ })).toBeVisible();

    await page.getByLabel("مجموعة يوسف خليل").selectOption({ label: "مجموعة دير البلح" });
    await expect(page.getByRole("status")).toContainText("يوسف خليل صار في مجموعة دير البلح");
    const section = page.locator("section", { has: page.getByRole("heading", { name: /مجموعة دير البلح/ }) });
    await expect(section).toContainText("يوسف خليل");

    page.once("dialog", (d) => d.accept());
    await section.getByRole("button", { name: "كلمة سر جديدة لـ يوسف خليل" }).click();
    const pw = page.getByRole("dialog", { name: "كلمة سر جديدة" });
    await expect(pw).toContainText(/[a-z]+\d{6}/);
    await expect(pw.getByRole("link", { name: "إرسال لولي الأمر على واتساب" })).toHaveAttribute("href", /wa\.me\/970/);

    await pw.getByRole("button", { name: "تم" }).click();
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "تصدير Excel" }).click()]);
    expect(dl.suggestedFilename()).toMatch(/^qabas-students-\d{4}-\d{2}-\d{2}\.csv$/);
  });
});
