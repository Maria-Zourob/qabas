// طبقة البيانات للمنصة: كل الصفحات تقرأ من هنا فقط.
// الآن: بيانات تجريبية (mock). لاحقًا: نفس الدوال تقرأ من Supabase عبر @qabas/api —
// تتغيّر هذه الملف فقط، ولا تتغيّر أي صفحة.
import type { Portfolio, Profile, Submission, Week } from "@qabas/shared";
import { mockApplications, mockGroups, mockMessages, mockProfiles, mockSubmissions, mockWeeks } from "./mock";

// يبقى true حتى نربط صفحات المنصة بـ Supabase (الخطوة القادمة بعد الإعداد)
export const DEMO = true;

export async function getDashboardStats() {
  return {
    newApplications: mockApplications.filter((a) => a.status === "new").length,
    students: mockProfiles.filter((p) => p.role === "student").length,
    pendingReviews: mockSubmissions.filter((s) => s.status === "submitted").length,
    unreadMessages: mockMessages.filter((m) => !m.is_read).length,
  };
}

export const listApplications = async () => mockApplications;
export const listMessages = async () => mockMessages;
export const listWeeks = async (): Promise<Week[]> => mockWeeks;
export const listGroups = async () => mockGroups;
export const listStudents = async () => mockProfiles.filter((p) => p.role === "student");
export const listMentors = async () => mockProfiles.filter((p) => p.role === "mentor");

export async function getProfile(username: string) {
  return mockProfiles.find((p) => p.username === username) ?? null;
}

export async function listSubmissionsFor(studentId: string) {
  return mockSubmissions
    .filter((s) => s.student_id === studentId)
    .map((s) => ({ ...s, week: mockWeeks.find((w) => w.id === s.week_id)! }));
}

/** تسليمات طلاب مجموعة المرشد (في Supabase تتكفّل RLS بهذا تلقائيًا) */
export async function listSubmissionsForMentor(mentorId: string) {
  const groups = mockGroups.filter((g) => g.mentor_id === mentorId).map((g) => g.id);
  const students = mockProfiles.filter((p) => p.group_id && groups.includes(p.group_id));
  return mockSubmissions
    .filter((s) => students.some((st) => st.id === s.student_id))
    .map((s) => ({
      ...s,
      week: mockWeeks.find((w) => w.id === s.week_id)!,
      student: students.find((st) => st.id === s.student_id)!,
    }));
}

export async function listStudentsForMentor(mentorId: string) {
  const groups = mockGroups.filter((g) => g.mentor_id === mentorId).map((g) => g.id);
  return mockProfiles.filter((p) => p.role === "student" && p.group_id && groups.includes(p.group_id));
}

export async function getPortfolio(username: string): Promise<(Portfolio & { group?: string }) | null> {
  const st = mockProfiles.find((p) => p.username === username && p.role === "student");
  if (!st) return null;
  const items = mockSubmissions
    .filter((s) => s.student_id === st.id && s.status === "reviewed")
    .map((s) => {
      const w = mockWeeks.find((x) => x.id === s.week_id)!;
      return {
        week_number: w.number,
        week_title: w.title,
        title: s.title,
        game_url: s.game_url,
        description: s.description,
        cover_path: s.cover_path,
        mentor_feedback: s.mentor_feedback,
        reviewed_at: s.reviewed_at,
      };
    })
    .sort((x, y) => x.week_number - y.week_number);
  return {
    username: st.username!,
    first_name: st.full_name.split(" ")[0],
    full_name: st.full_name,
    avatar_path: st.avatar_path,
    bio: st.bio,
    grade: st.grade,
    items,
    group: mockGroups.find((g) => g.id === st.group_id)?.name,
  };
}

export type SubmissionWithWeek = Submission & { week: Week };
export type SubmissionForReview = SubmissionWithWeek & { student: Profile };

// المستخدم «الحالي» في الوضع التجريبي
export const demoUsers = { admin: "maria", mentor: "abdulrahman", student: "sara" } as const;
