// ⚠️ ملف منسوخ تلقائيًا من packages/shared/src/schemas.ts — لا تعدّليه هنا، شغّلي pnpm sync:shared
// قواعد التحقق — نفس الملف يُستخدم في الموقع والتطبيق والـ Edge Functions
// (scripts/sync-shared.mjs ينسخه إلى supabase/functions/_shared)
import { z } from "zod";

const AREAS = ["غزة", "خان يونس", "بيت حانون", "دير البلح", "رفح"] as const;

// أرقام فلسطين: 059/056 أو +970/+972 — نقبل المسافات والشرطات ونحذفها
export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^(\+97[02]|0)5[69]\d{7}$/, "رقم الجوال غير صحيح"));

const name = z.string().trim().min(2, "الاسم قصير").max(80);
// حقل مخفي ضد البوتات: يجب أن يبقى فارغًا
const honeypot = z.string().max(0).optional();

export const interestFormSchema = z.object({
  studentName: name,
  grade: z.coerce.number().refine((g) => g === 8 || g === 9, "اختر الصف"),
  area: z.enum(AREAS, { errorMap: () => ({ message: "اختر المنطقة" }) }),
  guardianName: name,
  guardianPhone: phoneSchema,
  hasPhoneAtHome: z.boolean(),
  notes: z.string().trim().max(500).optional(),
  guardianConsent: z.literal(true, { errorMap: () => ({ message: "موافقة ولي الأمر مطلوبة" }) }),
  website: honeypot,
});

export const contactFormSchema = z
  .object({
    senderType: z.string().trim().max(40).optional(), // «أتواصل بصفتي»
    name,
    email: z.string().trim().email("الإيميل غير صحيح").optional().or(z.literal("")),
    phone: phoneSchema.optional().or(z.literal("")),
    body: z.string().trim().min(5, "الرسالة قصيرة").max(2000),
    website: honeypot,
  })
  .refine((v) => v.email || v.phone, { message: "اكتب إيميل أو رقم جوال", path: ["email"] });

export const joinFormSchema = z.object({
  name,
  email: z.string().trim().email("الإيميل غير صحيح"),
  phone: phoneSchema,
  roleInterest: z.string().trim().min(2).max(60),
  body: z.string().trim().min(10, "اكتب نبذة قصيرة").max(2000),
  website: honeypot,
});

export const partnerFormSchema = z.object({
  name,
  organization: z.string().trim().min(2).max(120),
  email: z.string().trim().email("الإيميل غير صحيح"),
  phone: phoneSchema.optional().or(z.literal("")),
  body: z.string().trim().min(10).max(2000),
  website: honeypot,
});

export const formSubmissionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("interest"), data: interestFormSchema }),
  z.object({ type: z.literal("contact"), data: contactFormSchema }),
  z.object({ type: z.literal("join"), data: joinFormSchema }),
  z.object({ type: z.literal("partner"), data: partnerFormSchema }),
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.]{3,30}$/, "حروف إنجليزية صغيرة وأرقام فقط (3–30)");

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(6, "كلمة السر قصيرة"),
});

export const approveApplicationSchema = z.object({
  applicationId: z.string().uuid(),
  username: usernameSchema,
  groupId: z.string().uuid().optional(),
});

export const submissionSchema = z.object({
  weekId: z.string().uuid(),
  title: z.string().trim().min(2, "اكتب اسم اللعبة").max(80),
  gameUrl: z.string().trim().url("الرابط غير صحيح").optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
});

export const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  status: z.enum(["needs_changes", "reviewed"]),
  feedback: z.string().trim().min(2, "اكتب ملاحظة").max(1000),
});

export const profileUpdateSchema = z.object({
  fullName: name.optional(),
  bio: z.string().trim().max(300).optional(),
});

export type InterestForm = z.infer<typeof interestFormSchema>;
export type ContactForm = z.infer<typeof contactFormSchema>;
export type JoinForm = z.infer<typeof joinFormSchema>;
export type PartnerForm = z.infer<typeof partnerFormSchema>;
export type FormSubmission = z.infer<typeof formSubmissionSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ApproveApplicationInput = z.infer<typeof approveApplicationSchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
