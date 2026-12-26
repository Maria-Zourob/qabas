import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll, trackErrors } from "./helpers";

test.describe("معرض الألعاب @mobile", () => {
  test("ألعاب من ملفات منشورة فقط، بالاسم الأول، مع فلتر وإعجاب", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/games");
    await expect(page.getByRole("heading", { name: "ألعاب من صنع طلابنا" })).toBeVisible();
    const cards = page.locator(".gm-card");
    await expect(cards).toHaveCount(6);
    // يوسف ملفه خاص: ألعابه لا تظهر
    await expect(page.locator(".gm-grid")).not.toContainText("يوسف");
    await expect(page.locator(".gm-grid")).not.toContainText("سارة أحمد");
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");

    await page.getByRole("button", { name: /الأسبوع 1 ·/ }).click();
    await expect(cards).toHaveCount(2);
    await page.getByRole("button", { name: "كل الألعاب" }).click();

    const like = cards.first().locator(".gm-like");
    const before = Number((await like.textContent())!.replace(/\D/g, ""));
    await like.click();
    await expect(like).toHaveAttribute("aria-pressed", "true");
    await expect(like).toContainText(String(before + 1));
    await page.reload();
    await expect(page.locator(".gm-card").first().locator(".gm-like")).toHaveAttribute("aria-pressed", "true");
    await expectNoHorizontalScroll(page);
    errors.expectNone();
  });

  test("الطالب يشوف إعجابات ألعابه ورابط المعرض", async ({ page }) => {
    await page.goto("/student");
    await expect(page.locator(".st-likes")).toContainText("44");
    await expect(page.getByRole("link", { name: "معرض الألعاب" })).toHaveAttribute("href", "/games");
  });
});
