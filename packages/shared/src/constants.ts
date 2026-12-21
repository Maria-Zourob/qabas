// ثوابت مشتركة بين الموقع والتطبيق ودوال السيرفر

export const AREAS = ["غزة", "خان يونس", "بيت حانون", "دير البلح", "رفح"] as const;
export type Area = (typeof AREAS)[number];

export const GRADES = [8, 9] as const;
export type Grade = (typeof GRADES)[number];

export const ROLES = ["admin", "mentor", "student"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "الإدارة",
  mentor: "مدرب",
  student: "طالب",
};

export const APPLICATION_STATUSES = ["new", "contacted", "accepted", "waitlisted", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  accepted: "مقبول",
  waitlisted: "قائمة انتظار",
  rejected: "غير مقبول",
};

export const SUBMISSION_STATUSES = ["submitted", "needs_changes", "reviewed"] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  submitted: "مُسلَّم",
  needs_changes: "يحتاج تعديل",
  reviewed: "تمت المراجعة",
};

export const MESSAGE_KINDS = ["contact", "join", "partner"] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];

// أدوار «انضم إلى قبس» — عدّليها حسب الصفحة النهائية
export const JOIN_ROLES = ["مرشد/ة", "مصمم/ة محتوى", "تصوير وإعلام", "تنسيق ولوجستيات"] as const;

export const AVATAR_MAX_PX = 400;
export const COVER_MAX_PX = 1200;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // بعد الضغط

// ---------- لوحة عمل الفريق ----------
export const TASK_STATUSES = ["todo", "in_progress", "in_review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "مخطّط",
  in_progress: "قيد التنفيذ",
  in_review: "بانتظار المراجعة",
  done: "مكتمل",
};

export const TASK_KINDS = ["session_report", "prep", "follow_up", "other"] as const;
export type TaskKind = (typeof TASK_KINDS)[number];
export const TASK_KIND_LABELS: Record<TaskKind, string> = {
  session_report: "تقرير جلسة",
  prep: "تحضير مادة",
  follow_up: "متابعة طالب",
  other: "مهمة أخرى",
};

export const TASK_PRIORITIES = ["low", "normal", "high"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = { low: "منخفضة", normal: "عادية", high: "عالية" };

/** أقل عدد أسابيع مراجَعة حتى يستحق الطالب الشهادة */
export const CERTIFICATE_MIN_WEEKS = 3;
export const DEFAULT_PROGRAM = "البرنامج الأول: أساسيات البرمجة وصناعة الألعاب";
