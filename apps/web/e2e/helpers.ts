import { expect, type Page } from "@playwright/test";

/** يجمع أخطاء الصفحة (JavaScript) — أي خطأ يُفشل الاختبار */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return {
    expectNone: () => expect(errors, `أخطاء في الصفحة:\n${errors.join("\n")}`).toEqual([]),
  };
}

/** لا شيء يخرج عن عرض الشاشة (تمرير أفقي) */
export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "في عنصر يخرج عن عرض الشاشة").toBeLessThanOrEqual(1);
}

/** يُظهر كل عناصر الحركة فورًا (حتى لا تنتظر الاختبارات الأنيميشن) */
export async function revealAll(page: Page) {
  await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}" });
  await page.evaluate(() => document.querySelectorAll(".rv,.rv-sec").forEach((e) => e.classList.add("rv-in", "in")));
}

export const PAGES = [
  { path: "/", h1: /قبس|شعلة|نشعل/ },
  { path: "/about", h1: /.+/ },
  { path: "/method", h1: /.+/ },
  { path: "/programs", h1: /.+/ },
  { path: "/programs/first", h1: /.+/ },
  { path: "/programs/first/register", h1: /.+/ },
  { path: "/team", h1: /.+/ },
  { path: "/partners", h1: /.+/ },
  { path: "/contact", h1: /.+/ },
];
