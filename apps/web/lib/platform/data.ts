// طبقة البيانات للمنصة: كل الصفحات تقرأ من هنا فقط.
// الوضع التجريبي (DEMO): بيانات mock.ts.
// الوضع الحقيقي (LIVE): Supabase عبر @qabas/api بجلسة المستخدم، وRLS تحدّد ما يراه كل دور.
// للتبديل انظري lib/platform/env.ts — لا تتغيّر أي صفحة.
import * as api from "@qabas/api";
import type { Application, Group, Message, Portfolio, Profile, Role, Submission, Week } from "@qabas/shared";
import { signPaths } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { DEMO } from "./env";
import { mockApplications, mockGroups, mockMessages, mockProfiles, mockSubmissions, mockWeeks } from "./mock";

export { DEMO, LIVE } from "./env";

export type Person = Profile & { avatar_url?: string | null };
export type SubmissionWithWeek = Submission & { week: Week; cover_url?: string | null };
export type SubmissionForReview = SubmissionWithWeek & { student: Person };

// المستخدم «الحالي» في الوضع التجريبي
export const demoUsers = { admin: "maria", mentor: "abdulrahman", student: "sara" } as const;

const db = () => createClient();

async function withAvatars<T extends Profile>(rows: T[]): Promise<(T & { avatar_url: string | null })[]> {
  const urls = await signPaths("avatars", rows.map((r) => r.avatar_path));
  return rows.map((r) => ({ ...r, avatar_url: r.avatar_path ? (urls.get(r.avatar_path) ?? null) : null }));
}

/* ------------------------------ الجلسة ------------------------------ */

/** المستخدم الداخل الآن. في الوضع التجريبي: المستخدم التجريبي للدور المطلوب */
export async function getCurrentUser(demoRole: Role): Promise<Person | null> {
  if (DEMO) return mockProfiles.find((p) => p.username === demoUsers[demoRole]) ?? null;
  const me = await api.getMyProfile(await db());
  return me ? (await withAvatars([me]))[0] : null;
}

/** هل يجب على الطالب تغيير كلمة السر المؤقتة؟ */
export async function mustChangePassword() {
  if (DEMO) return false;
  const { data } = await (await db()).auth.getUser();
  return data.user?.user_metadata?.must_change_password === true;
}

/* ------------------------------ الإدارة ------------------------------ */

export async function getDashboardStats() {
  if (!DEMO) return api.getDashboardStats(await db());
  return {
    newApplications: mockApplications.filter((a) => a.status === "new").length,
    students: mockProfiles.filter((p) => p.role === "student").length,
    pendingReviews: mockSubmissions.filter((s) => s.status === "submitted").length,
    unreadMessages: mockMessages.filter((m) => !m.is_read).length,
  };
}

export async function listApplications(): Promise<Application[]> {
  return DEMO ? mockApplications : api.listApplications(await db());
}
export async function listMessages(): Promise<Message[]> {
  return DEMO ? mockMessages : api.listMessages(await db());
}
export async function listWeeks(): Promise<Week[]> {
  return DEMO ? mockWeeks : api.listWeeks(await db());
}
export async function listGroups(): Promise<Group[]> {
  return DEMO ? mockGroups : api.listGroups(await db());
}
export async function listStudents(): Promise<Person[]> {
  if (DEMO) return mockProfiles.filter((p) => p.role === "student");
  return withAvatars(await api.listProfiles(await db(), { role: "student" }));
}
export async function listMentors(): Promise<Person[]> {
  if (DEMO) return mockProfiles.filter((p) => p.role === "mentor");
  return api.listProfiles(await db(), { role: "mentor" });
}

/** عدد التسليمات لكل أسبوع (لصفحة الأسابيع: لا نسمح بحذف أسبوع فيه تسليمات) */
export async function weekSubmissionCounts(): Promise<Record<string, number>> {
  const ids = DEMO
    ? mockSubmissions.map((s) => s.week_id)
    : (((await (await db()).from("submissions").select("week_id")).data ?? []) as { week_id: string }[]).map((r) => r.week_id);
  return ids.reduce<Record<string, number>>((acc, id) => ((acc[id] = (acc[id] ?? 0) + 1), acc), {});
}

/* ------------------------------ التسليمات ------------------------------ */

const SUB_SELECT = "*, week:weeks(*)";
const REVIEW_SELECT = "*, week:weeks(*), student:profiles!submissions_student_id_fkey(*)";

async function withCovers<T extends Submission>(rows: T[]): Promise<(T & { cover_url: string | null })[]> {
  const urls = await signPaths("submissions", rows.map((r) => r.cover_path));
  return rows.map((r) => ({ ...r, cover_url: r.cover_path ? (urls.get(r.cover_path) ?? null) : null }));
}

export async function listSubmissionsFor(studentId: string): Promise<SubmissionWithWeek[]> {
  if (DEMO)
    return mockSubmissions
      .filter((s) => s.student_id === studentId)
      .map((s) => ({ ...s, week: mockWeeks.find((w) => w.id === s.week_id)! }));
  const { data, error } = await (await db())
    .from("submissions")
    .select(SUB_SELECT)
    .eq("student_id", studentId)
    .order("created_at");
  if (error) throw new api.ApiError(error.message);
  return withCovers(data as SubmissionWithWeek[]);
}

/** تسليمات طلاب المرشد. في Supabase: RLS تُرجع للمرشد طلاب مجموعته فقط، وللإدارة الجميع */
export async function listSubmissionsForMentor(mentorId: string): Promise<SubmissionForReview[]> {
  if (DEMO) {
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
  const { data, error } = await (await db()).from("submissions").select(REVIEW_SELECT).order("updated_at", { ascending: false });
  if (error) throw new api.ApiError(error.message);
  return withCovers(data as SubmissionForReview[]);
}

/** كل ما ينتظر المراجعة (لصفحة الإدارة الرئيسية) */
export async function listPendingReviews(): Promise<SubmissionForReview[]> {
  if (DEMO) {
    const all = await Promise.all(mockGroups.map((g) => listSubmissionsForMentor(g.mentor_id ?? "")));
    return all.flat().filter((s) => s.status === "submitted");
  }
  const { data, error } = await (await db())
    .from("submissions")
    .select(REVIEW_SELECT)
    .eq("status", "submitted")
    .order("updated_at", { ascending: false })
    .limit(8);
  if (error) throw new api.ApiError(error.message);
  return data as SubmissionForReview[];
}

export async function listStudentsForMentor(mentorId: string): Promise<Person[]> {
  if (DEMO) {
    const groups = mockGroups.filter((g) => g.mentor_id === mentorId).map((g) => g.id);
    return mockProfiles.filter((p) => p.role === "student" && p.group_id && groups.includes(p.group_id));
  }
  const groups = (await api.listGroups(await db())).filter((g) => g.mentor_id === mentorId).map((g) => g.id);
  const students = await api.listProfiles(await db(), { role: "student" });
  return withAvatars(students.filter((s) => s.group_id && groups.includes(s.group_id)));
}

/* ------------------------------ ملف الإنجاز ------------------------------ */

const HOME = { admin: "/admin", mentor: "/mentor", student: "/student" } as const;

/** من يشاهد الملف؟ (لزر الرجوع) وهل الملف عام؟ (لزر المشاركة) */
export async function getPortfolioViewer(username: string): Promise<{ backHref: string; isPublic: boolean; isOwner: boolean }> {
  if (DEMO) {
    const st = mockProfiles.find((p) => p.username === username);
    return { backHref: "/student", isPublic: !!st?.public_portfolio, isOwner: username === demoUsers.student };
  }
  const client = await db();
  const me = await api.getMyProfile(client).catch(() => null);
  const { data } = await client.from("profiles").select("public_portfolio").eq("username", username).maybeSingle();
  return {
    backHref: me ? HOME[me.role] : "/",
    // الزائر لا يقرأ جدول profiles؛ ووصوله للملف أصلًا يعني أنه عام
    isPublic: data ? !!data.public_portfolio : true,
    isOwner: me?.username === username,
  };
}

export async function getPortfolio(username: string): Promise<(Portfolio & { group?: string }) | null> {
  if (!DEMO) {
    // get_portfolio في القاعدة تتحقق من الصلاحية (عام، أو الطالب نفسه، أو مرشده، أو الإدارة)
    const p = await api.getPortfolio(await db(), username).catch(() => null);
    if (!p) return null;
    const [avatars, covers] = await Promise.all([
      signPaths("avatars", [p.avatar_path]),
      signPaths("submissions", p.items.map((i) => i.cover_path)),
    ]);
    return {
      ...p,
      avatar_path: p.avatar_path ? (avatars.get(p.avatar_path) ?? null) : null,
      items: p.items.map((i) => ({ ...i, cover_path: i.cover_path ? (covers.get(i.cover_path) ?? null) : null })),
    };
  }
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
