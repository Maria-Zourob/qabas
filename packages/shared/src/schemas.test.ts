import { describe, expect, it } from "vitest";
import {
  formSubmissionSchema,
  interestFormSchema,
  loginSchema,
  messageFormSchema,
  phoneSchema,
  taskReviewSchema,
  taskSchema,
  weekSchema,
} from "./schemas";

const interest = {
  studentName: "يوسف خالد",
  grade: 8,
  area: "خان يونس",
  guardianName: "خالد أحمد",
  guardianPhone: "059-912 3456",
  hasPhoneAtHome: true,
  guardianConsent: true as const,
  website: "",
};

describe("رقم الجوال", () => {
  it("يقبل الأرقام الفلسطينية المحلية والدولية ويشيل المسافات", () => {
    expect(phoneSchema.parse("059 912 3456")).toBe("0599123456");
    expect(phoneSchema.parse("+970599123456")).toBe("+970599123456");
    expect(phoneSchema.parse("0569123456")).toBe("0569123456");
  });
  it("يرفض الأرقام الغلط", () => {
    for (const bad of ["12345", "0799123456", "059912345", "abc"]) expect(phoneSchema.safeParse(bad).success).toBe(false);
  });
});

describe("نموذج تسجيل الاهتمام", () => {
  it("يقبل طلبًا سليمًا", () => {
    expect(interestFormSchema.safeParse(interest).success).toBe(true);
  });
  it("يشترط موافقة ولي الأمر", () => {
    expect(interestFormSchema.safeParse({ ...interest, guardianConsent: false }).success).toBe(false);
  });
  it("الصف 8 أو 9 فقط", () => {
    expect(interestFormSchema.safeParse({ ...interest, grade: 7 }).success).toBe(false);
    expect(interestFormSchema.safeParse({ ...interest, grade: "9" }).success).toBe(true);
  });
  it("يرفض البوتات (الحقل المخفي معبّأ)", () => {
    expect(interestFormSchema.safeParse({ ...interest, website: "http://spam" }).success).toBe(false);
  });
  it("المنطقة من القائمة فقط", () => {
    expect(interestFormSchema.safeParse({ ...interest, area: "تل أبيب" }).success).toBe(false);
  });
});

describe("نموذج تواصل معنا", () => {
  const msg = { who: "parent" as const, name: "أم يوسف", reach: "0599123456", body: "متى يبدأ البرنامج؟", website: "" };
  it("يقبل رقم واتساب أو إيميل في نفس الحقل", () => {
    expect(messageFormSchema.safeParse(msg).success).toBe(true);
    expect(messageFormSchema.safeParse({ ...msg, reach: "mom@example.com" }).success).toBe(true);
  });
  it("يرفض وسيلة تواصل غير مفهومة", () => {
    expect(messageFormSchema.safeParse({ ...msg, reach: "hello there" }).success).toBe(false);
  });
  it("يفرّق نوع الإرسال (اهتمام / رسالة)", () => {
    expect(formSubmissionSchema.safeParse({ type: "message", data: msg }).success).toBe(true);
    expect(formSubmissionSchema.safeParse({ type: "interest", data: msg }).success).toBe(false);
  });
});

describe("الدخول", () => {
  it("اسم المستخدم يتحوّل لحروف صغيرة", () => {
    expect(loginSchema.parse({ username: " Sara ", password: "123456" }).username).toBe("sara");
  });
  it("يرفض الحروف العربية في اسم المستخدم", () => {
    expect(loginSchema.safeParse({ username: "سارة", password: "123456" }).success).toBe(false);
  });
});

describe("الأسابيع والمهام", () => {
  it("الأسبوع يحتاج عنوانًا ورابط فيديو صحيح إن وُجد", () => {
    expect(weekSchema.safeParse({ number: 1, title: "التكرار", videoUrl: "" }).success).toBe(true);
    expect(weekSchema.safeParse({ number: 1, title: "ت" }).success).toBe(false);
    expect(weekSchema.safeParse({ number: 1, title: "التكرار", videoUrl: "not a url" }).success).toBe(false);
  });
  it("تقرير الجلسة يقبل الحضور والتاريخ", () => {
    const r = taskSchema.safeParse({ kind: "session_report", title: "تقرير جلسة", sessionDate: "2026-12-20", presentIds: ["a", "b"] });
    expect(r.success).toBe(true);
    expect(taskSchema.safeParse({ kind: "session_report", title: "تقرير", sessionDate: "20/12/2026" }).success).toBe(false);
  });
  it("التقييم من 1 إلى 5 فقط", () => {
    expect(taskReviewSchema.safeParse({ taskId: "x", rating: 5, decision: "approve" }).success).toBe(true);
    expect(taskReviewSchema.safeParse({ taskId: "x", rating: 6, decision: "approve" }).success).toBe(false);
    expect(taskReviewSchema.safeParse({ taskId: "x", rating: 0, decision: "return" }).success).toBe(false);
  });
});
