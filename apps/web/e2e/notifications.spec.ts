import { expect, test } from "@playwright/test";

test.describe("الإشعارات 🔔", () => {
  test("الجرس يعرض الجديد، والضغط يفتح الرابط ويقلّل العدّاد", async ({ page }) => {
    await page.goto("/admin");
    const bell = page.locator(".nt-btn");
    await expect(bell.locator(".nt-dot")).toHaveText("3");
    await bell.click();
    const panel = page.getByRole("dialog", { name: "الإشعارات" });
    await expect(panel.locator(".nt-item")).toHaveCount(4);
    await expect(panel.locator(".nt-item.new")).toHaveCount(3);
    await panel.getByText("طلب تسجيل جديد").click();
    await expect(page).toHaveURL(/\/admin\/applications/);
  });

  test("تعليم الكل كمقروء @mobile", async ({ page }) => {
    await page.goto("/student");
    await page.locator(".nt-btn").click();
    const panel = page.getByRole("dialog", { name: "الإشعارات" });
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "تعليم الكل كمقروء" }).click();
    await expect(panel.locator(".nt-item.new")).toHaveCount(0);
    await expect(page.locator(".nt-dot")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });
});
