// قواعد التحقق — نفس الملف يُستخدم في الموقع (المتصفح والسيرفر) والتطبيق لاحقًا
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

// «تواصل معنا» نموذج واحد لكل الرسائل: عامة، انضمام للفريق، شراكة.
// الصفة (who) تحدد نوع الرسالة. reach = إيميل أو رقم واتساب في حقل واحد.
export const SENDER_TYPES = ["parent", "partner", "volunteer", "other"] as const;
export type SenderType = (typeof SENDER_TYPES)[number];

export const messageFormSchema = z.object({
  who: z.enum(SENDER_TYPES),
  name,
  reach: z
    .string()
    .trim()
    .min(5, "اكتب إيميلك أو رقم واتساب")
    .max(120)
    .refine(
      (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || /^\+?[\d\s-]{8,16}$/.test(v),
      "اكتب إيميلًا صحيحًا أو رقم واتساب",
    ),
  body: z.string().trim().min(5, "الرسالة قصيرة").max(2000, "الرسالة طويلة"),
  website: honeypot,
});

export const formSubmissionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("interest"), data: interestFormSchema }),
  z.object({ type: z.literal("message"), data: messageFormSchema }),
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

export const weekSchema = z.object({
  id: z.string().optional(),
  number: z.coerce.number().int().min(1, "رقم الأسبوع من 1").max(52),
  title: z.string().trim().min(2, "اكتب عنوانًا للأسبوع").max(80),
  summary: z.string().trim().max(300).optional().or(z.literal("")),
  task: z.string().trim().max(600).optional().or(z.literal("")),
  videoUrl: z.string().trim().url("رابط الفيديو غير صحيح").optional().or(z.literal("")),
  published: z.boolean().default(false),
});

const optText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const taskSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(["session_report", "prep", "follow_up", "other"]),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  title: z.string().trim().min(2, "اكتب عنوانًا للمهمة").max(120),
  description: optText(2000),
  assigneeId: z.string().optional(), // الإدارة فقط؛ المدرب دائمًا لنفسه
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  groupId: z.string().optional().or(z.literal("")),
  weekId: z.string().optional().or(z.literal("")),
  sessionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  presentIds: z.array(z.string()).max(60).default([]),
  covered: optText(2000),
  challenges: optText(2000),
  nextSteps: optText(2000),
});

export const taskReviewSchema = z.object({
  taskId: z.string(),
  rating: z.number().int().min(1).max(5),
  note: optText(2000),
  decision: z.enum(["approve", "return"]),
});

export const profileUpdateSchema = z.object({
  fullName: name.optional(),
  bio: z.string().trim().max(300).optional(),
});

export type InterestForm = z.infer<typeof interestFormSchema>;
export type MessageForm = z.infer<typeof messageFormSchema>;
export type FormSubmission = z.infer<typeof formSubmissionSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ApproveApplicationInput = z.infer<typeof approveApplicationSchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type WeekInput = z.infer<typeof weekSchema>;
export type TaskInput = z.infer<typeof taskSchema>;
export type TaskReviewInput = z.infer<typeof taskReviewSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
