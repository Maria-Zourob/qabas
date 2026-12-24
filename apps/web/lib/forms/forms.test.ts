import { afterEach, describe, expect, it, vi } from "vitest";
import { emailTemplate, waHref } from "./email";
import { allow } from "./rate-limit";

describe("رابط واتساب", () => {
  it("يحوّل الرقم المحلي لدولي (970)", () => {
    expect(waHref("0599123456")).toBe("https://wa.me/970599123456");
    expect(waHref("059-912 3456")).toBe("https://wa.me/970599123456");
  });
  it("يحافظ على الرقم الدولي", () => {
    expect(waHref("+970599123456")).toBe("https://wa.me/970599123456");
    expect(waHref("00970599123456")).toBe("https://wa.me/970599123456");
  });
  it("يضيف نص الرسالة مرمّزًا", () => {
    expect(waHref("0599123456", "مرحبًا")).toBe(`https://wa.me/970599123456?text=${encodeURIComponent("مرحبًا")}`);
  });
});

describe("إيميل الإشعار", () => {
  it("يهرّب أي HTML يكتبه الزائر", () => {
    const html = emailTemplate("رسالة", { الاسم: "<script>alert(1)</script>" });
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });
  it("يتجاهل الحقول الفارغة ويضيف أزرار الرد", () => {
    const html = emailTemplate("طلب", { الاسم: "سارة", ملاحظات: "" }, [{ label: "واتساب", href: "https://wa.me/1", primary: true }]);
    expect(html).not.toContain("ملاحظات");
    expect(html).toContain("https://wa.me/1");
    expect(html).toContain("لوحة الإدارة");
  });
});

describe("حدّ المحاولات", () => {
  afterEach(() => vi.useRealTimers());
  it("5 مرات لكل جهاز خلال 10 دقائق، ثم يسمح من جديد", () => {
    vi.useFakeTimers();
    const ip = "1.2.3.4-" + Math.random();
    for (let i = 0; i < 5; i++) expect(allow(ip)).toBe(true);
    expect(allow(ip)).toBe(false);
    expect(allow("other-" + Math.random())).toBe(true);
    vi.advanceTimersByTime(10 * 60 * 1000 + 1);
    expect(allow(ip)).toBe(true);
  });
});
