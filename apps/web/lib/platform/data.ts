// طبقة البيانات للمنصة: كل الصفحات تقرأ من هنا فقط.
// الوضع التجريبي (DEMO): بيانات mock.ts.
// الوضع الحقيقي (LIVE): Supabase عبر @qabas/api بجلسة المستخدم، وRLS تحدّد ما يراه كل دور.
// للتبديل انظري lib/platform/env.ts — لا تتغيّر أي صفحة.
import * as api from "@qabas/api";
import { cache } from "react";
import type { Application, Certificate, CertificateCheck, Group, Message, Portfolio, Profile, Role, Submission, Task, TaskComment, Week } from "@qabas/shared";
import { createAdminClient, signPaths } from "@/lib/supabase/admin";
import { firstName, type InsightInput } from "./insights";
import { createClient } from "@/lib/supabase/server";
import { DEMO } from "./env";
import {
  mockApplications,
  mockCertificates,
  mockGroups,
  mockMessages,
  mockProfiles,
  mockSubmissions,
  mockTaskComments,
  mockTasks,
  mockWeeks,
  DEMO_NOW,
} from "./mock";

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
// cache: طلب واحد للصفحة مهما استُدعيت (الصفحة + الشريط الجانبي + الدوال)
export const getCurrentUser = cache(async (demoRole: Role): Promise<Person | null> => {
  if (DEMO) return mockProfiles.find((p) => p.username === demoUsers[demoRole]) ?? null;
  const me = await api.getMyProfile(await db());
  return me ? (await withAvatars([me]))[0] : null;
});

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
    first_name: firstName(st.full_name),
    full_name: st.full_name,
    avatar_path: st.avatar_path,
    bio: st.bio,
    grade: st.grade,
    items,
    group: mockGroups.find((g) => g.id === st.group_id)?.name,
  };
}

/* ------------------------------ لوحة عمل الفريق ------------------------------ */

export type BoardTask = Task & { photo_urls: string[] };
export type BoardData = {
  tasks: BoardTask[];
  comments: TaskComment[];
  people: Pick<Profile, "id" | "full_name" | "role" | "group_id">[]; // المدربون والإدارة والطلاب (للحضور)
  groups: Group[];
  weeks: Week[];
};

/** المهام التي يراها المستخدم (RLS: المدرب مهامه، الإدارة الجميع) + ما تحتاجه اللوحة */
export async function getBoard(viewer: Person): Promise<BoardData> {
  if (DEMO) {
    const tasks = mockTasks.filter((t) => viewer.role === "admin" || t.assignee_id === viewer.id);
    const ids = new Set(tasks.map((t) => t.id));
    const groups = viewer.role === "admin" ? mockGroups : mockGroups.filter((g) => g.mentor_id === viewer.id);
    const gids = new Set(groups.map((g) => g.id));
    return {
      tasks: tasks.map((t) => ({ ...t, photo_urls: [] })),
      comments: mockTaskComments.filter((c) => ids.has(c.task_id)),
      people: mockProfiles
        .filter((p) => p.role !== "student" || (p.group_id && gids.has(p.group_id)))
        .map(({ id, full_name, role, group_id }) => ({ id, full_name, role, group_id })),
      groups,
      weeks: mockWeeks,
    };
  }
  const client = await db();
  const tasks = await api.listTasks(client);
  const [comments, profiles, groups, weeks, photos] = await Promise.all([
    tasks.length
      ? client.from("task_comments").select("*").in("task_id", tasks.map((t) => t.id)).order("created_at").then((r) => (r.data ?? []) as TaskComment[])
      : Promise.resolve([] as TaskComment[]),
    // RLS: الإدارة ترى الجميع؛ المدرب يرى نفسه وطلاب مجموعته — والأسماء تأتي من الطرفين
    client.from("profiles").select("id, full_name, role, group_id").then((r) => (r.data ?? []) as BoardData["people"]),
    api.listGroups(client),
    api.listWeeks(client),
    signPaths("reports", tasks.flatMap((t) => t.photos)),
  ]);
  return {
    tasks: tasks.map((t) => ({ ...t, photo_urls: t.photos.map((p) => photos.get(p) ?? "").filter(Boolean) })),
    comments,
    people: profiles,
    groups: viewer.role === "admin" ? groups : groups.filter((g) => g.mentor_id === viewer.id),
    weeks,
  };
}

/* ------------------------------ الشهادات ------------------------------ */

export type CertificateRow = { student: Person; reviewed: number; certificate: Certificate | null; group?: string };

/** كل الطلاب مع عدد أسابيعهم المراجَعة وشهادتهم إن وُجدت (للإدارة) */
export async function listCertificateRows(): Promise<CertificateRow[]> {
  const students = await listStudents();
  const groups = await listGroups();
  let subs: Pick<Submission, "student_id" | "status">[];
  let certs: Certificate[];
  if (DEMO) {
    subs = mockSubmissions;
    certs = mockCertificates;
  } else {
    const client = await db();
    subs = ((await client.from("submissions").select("student_id, status").eq("status", "reviewed")).data ?? []) as typeof subs;
    certs = await api.listCertificates(client);
  }
  return students.map((st) => ({
    student: st,
    reviewed: subs.filter((x) => x.student_id === st.id && x.status === "reviewed").length,
    certificate: certs.find((c) => c.student_id === st.id) ?? null,
    group: groups.find((g) => g.id === st.group_id)?.name,
  }));
}

export async function getMyCertificate(studentId: string): Promise<Certificate | null> {
  if (DEMO) return mockCertificates.find((c) => c.student_id === studentId && !c.revoked) ?? null;
  const { data } = await (await db()).from("certificates").select("*").eq("student_id", studentId).eq("revoked", false).maybeSingle();
  return (data as Certificate) ?? null;
}

/** التحقق من شهادة بالرمز (عام) */
export async function verifyCertificate(code: string): Promise<CertificateCheck | null> {
  if (DEMO) {
    const up = code.toUpperCase();
    const demoId = up.startsWith("DEMO-") ? up.slice(5).toLowerCase() : null;
    const c =
      mockCertificates.find((x) => x.code === up) ??
      (demoId && mockProfiles.some((p) => p.id === demoId)
        ? { ...mockCertificates[0], code: up, student_id: demoId, weeks_done: mockSubmissions.filter((x) => x.student_id === demoId && x.status === "reviewed").length, issued_at: new Date().toISOString() }
        : null);
    if (!c) return null;
    const st = mockProfiles.find((p) => p.id === c.student_id)!;
    return { code: c.code, full_name: st.full_name, program: c.program, weeks_done: c.weeks_done, issued_at: c.issued_at, revoked: c.revoked };
  }
  return api.verifyCertificate(await db(), code).catch(() => null);
}

/* ------------------------------ التحليلات ------------------------------ */
// مدخلات insights.ts. نطاقها يحدده «من يسأل»:
// - admin: كل شيء · mentor: طلاب مجموعته فقط · "system": للملخص الآلي وتقرير الأثر (سيرفر فقط).
// أرقام أولياء الأمور تُقرأ بالـ service role لكن فقط لطلاب ظهروا للمستخدم عبر RLS.

export async function getInsightInput(scope: Person | "system"): Promise<InsightInput> {
  const mentorId = scope !== "system" && scope.role === "mentor" ? scope.id : null;
  if (DEMO) {
    const groups = mentorId ? mockGroups.filter((g) => g.mentor_id === mentorId) : mockGroups;
    const gids = new Set(groups.map((g) => g.id));
    const students = mockProfiles.filter((p) => p.role === "student" && (!mentorId || (p.group_id && gids.has(p.group_id))));
    const sids = new Set(students.map((s) => s.id));
    const guardians: InsightInput["guardians"] = {};
    mockApplications.forEach((a) => a.student_id && sids.has(a.student_id) && (guardians[a.student_id] = { name: a.guardian_name, phone: a.guardian_phone }));
    return {
      students,
      groups,
      weeks: mockWeeks,
      submissions: mockSubmissions.filter((s) => sids.has(s.student_id)),
      reports: mockTasks.filter((t) => t.kind === "session_report" && t.group_id && gids.has(t.group_id)),
      guardians,
      trainers: mockProfiles.filter((p) => p.role === "mentor"),
      certificates: mockCertificates.filter((c) => !c.revoked).length,
      now: DEMO_NOW,
    };
  }
  const client = scope === "system" ? createAdminClient() : await db();
  const [profiles, groups, weeks, submissions, reports, certs] = await Promise.all([
    client.from("profiles").select("*").then((r) => (r.data ?? []) as Profile[]),
    api.listGroups(client),
    api.listWeeks(client),
    client.from("submissions").select("id, student_id, week_id, title, status, mentor_feedback, game_url, created_at, updated_at").then((r) => (r.data ?? []) as Submission[]),
    client.from("tasks").select("id, status, group_id, week_id, session_date, present_ids, assignee_id, rating, created_at").eq("kind", "session_report").then((r) => (r.data ?? []) as Task[]),
    client.from("certificates").select("id", { count: "exact", head: true }).eq("revoked", false).then((r) => r.count ?? 0),
  ]);
  const myGroups = mentorId ? groups.filter((g) => g.mentor_id === mentorId) : groups;
  const gids = new Set(myGroups.map((g) => g.id));
  const students = profiles.filter((p) => p.role === "student" && (!mentorId || (p.group_id && gids.has(p.group_id))));
  const sids = students.map((s) => s.id);
  const guardians: InsightInput["guardians"] = {};
  if (sids.length && scope !== "system") {
    const { data } = await createAdminClient().from("applications").select("student_id, guardian_name, guardian_phone").in("student_id", sids);
    data?.forEach((a) => a.student_id && (guardians[a.student_id] = { name: a.guardian_name, phone: a.guardian_phone }));
  }
  const set = new Set(sids);
  return {
    students,
    groups: myGroups,
    weeks,
    submissions: submissions.filter((s) => set.has(s.student_id)),
    reports: reports.filter((r) => r.group_id && gids.has(r.group_id)),
    guardians,
    trainers: profiles.filter((p) => p.role === "mentor"),
    certificates: certs,
    now: new Date(),
  };
}

/* ------------------------------ معرض الألعاب ------------------------------ */
// ألعاب تمت مراجعتها لطلاب ملفاتهم منشورة (موافقة الأهل) — بالاسم الأول فقط.

export type GalleryGame = {
  id: string;
  title: string;
  description: string | null;
  game_url: string | null;
  cover_url: string | null;
  week_number: number;
  week_title: string;
  first_name: string;
  username: string;
  likes: number;
  reviewed_at: string | null;
};

export async function getGallery(): Promise<GalleryGame[]> {
  if (DEMO) {
    const pub = mockProfiles.filter((p) => p.role === "student" && p.public_portfolio && p.username);
    return mockSubmissions
      .filter((s) => s.status === "reviewed" && pub.some((p) => p.id === s.student_id))
      .map((s, i) => {
        const st = pub.find((p) => p.id === s.student_id)!;
        const w = mockWeeks.find((x) => x.id === s.week_id)!;
        return {
          id: s.id,
          title: s.title,
          description: s.description,
          game_url: s.game_url,
          cover_url: null,
          week_number: w.number,
          week_title: w.title,
          first_name: firstName(st.full_name),
          username: st.username!,
          likes: [12, 7, 21, 4, 9, 15][i % 6],
          reviewed_at: s.reviewed_at,
        };
      })
      .sort((a, b) => (b.reviewed_at ?? "").localeCompare(a.reviewed_at ?? ""));
  }
  const admin = createAdminClient();
  const { data: students } = await admin.from("profiles").select("id, full_name, username").eq("role", "student").eq("public_portfolio", true);
  const pub = (students ?? []).filter((s) => s.username);
  if (!pub.length) return [];
  const [{ data: subs }, weeks] = await Promise.all([
    admin
      .from("submissions")
      .select("id, student_id, week_id, title, description, game_url, cover_path, reviewed_at")
      .eq("status", "reviewed")
      .in("student_id", pub.map((s) => s.id))
      .order("reviewed_at", { ascending: false })
      .limit(120),
    api.listWeeks(admin),
  ]);
  const list = subs ?? [];
  const [covers, likes] = await Promise.all([
    signPaths("submissions", list.map((s) => s.cover_path)),
    list.length ? admin.rpc("like_counts", { ids: list.map((s) => s.id) }).then((r) => (r.data ?? []) as { submission_id: string; likes: number }[]) : Promise.resolve([]),
  ]);
  return list.map((s) => {
    const st = pub.find((p) => p.id === s.student_id)!;
    const w = weeks.find((x) => x.id === s.week_id);
    return {
      id: s.id,
      title: s.title,
      description: s.description,
      game_url: s.game_url,
      cover_url: s.cover_path ? (covers.get(s.cover_path) ?? null) : null,
      week_number: w?.number ?? 0,
      week_title: w?.title ?? "",
      first_name: firstName(st.full_name),
      username: st.username!,
      likes: Number(likes.find((l) => l.submission_id === s.id)?.likes ?? 0),
      reviewed_at: s.reviewed_at,
    };
  });
}

/** مجموع إعجابات ألعاب الطالب (يظهر في صفحته — تحفيز) */
export async function getMyLikes(studentId: string): Promise<number> {
  if (DEMO) return mockProfiles.find((p) => p.id === studentId)?.public_portfolio ? 44 : 0;
  try {
    const client = await db();
    const { data: subs } = await client.from("submissions").select("id").eq("student_id", studentId).eq("status", "reviewed");
    if (!subs?.length) return 0;
    const { data } = await client.rpc("like_counts", { ids: subs.map((s) => s.id) });
    return ((data ?? []) as { likes: number }[]).reduce((n, r) => n + Number(r.likes), 0);
  } catch {
    return 0; // قبل تشغيل migration 0007
  }
}

/** عدد الألعاب المراجَعة لكل طالب — استعلام واحد بدل استعلام لكل طالب */
export async function reviewedCountByStudent(): Promise<Record<string, number>> {
  const rows = DEMO
    ? mockSubmissions.filter((s) => s.status === "reviewed").map((s) => s.student_id)
    : (((await (await db()).from("submissions").select("student_id").eq("status", "reviewed")).data ?? []) as { student_id: string }[]).map((r) => r.student_id);
  return rows.reduce<Record<string, number>>((m, id) => ((m[id] = (m[id] ?? 0) + 1), m), {});
}
