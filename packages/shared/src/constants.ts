// ثوابت مشتركة بين الموقع والتطبيق ودوال السيرفر

export const AREAS = ["غزة", "خان يونس", "بيت حانون", "دير البلح", "رفح"] as const;
export type Area = (typeof AREAS)[number];

export const GRADES = [8, 9] as const;
export type Grade = (typeof GRADES)[number];

export const ROLES = ["admin", "mentor", "student"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "الإدارة",
  mentor: "مرشد",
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
