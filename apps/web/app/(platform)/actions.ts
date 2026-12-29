"use server";
// كل عمليات الكتابة في المنصة تمرّ من هنا (Server Actions).
// - الوضع التجريبي: ترجع نجاحًا بدون حفظ، والواجهة تحدّث نفسها محليًا.
// - الوضع الحقيقي: تستدعي @qabas/api بجلسة المستخدم، وRLS في القاعدة هي الحارس الحقيقي.
// كل دالة ترجع { ok: true, ... } أو { ok: false, error } — ولا ترمي أخطاء للواجهة.
import * as api from "@qabas/api";
import {
  approveApplicationSchema,
  reviewSchema,
  submissionSchema,
  taskReviewSchema,
  taskSchema,
  weekSchema,
  type ApplicationStatus,
  type Group,
  type Task,
  type TaskComment,
  type TaskInput,
  type TaskReviewInput,
  type TaskStatus,
} from "@qabas/shared";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { DEMO, INTERNAL_EMAIL_DOMAIN } from "@/lib/platform/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { demoNotices, type Notice } from "@/lib/platform/notifications";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

/** صور فقط (JPEG/PNG/WebP) — التطبيق يضغطها WebP قبل الرفع */
const isImage = (f: Blob) => ["image/webp", "image/jpeg", "image/png", ""].includes(f.type);

const fail = (e: unknown): { ok: false; error: string } => ({
  ok: false,
  error: e instanceof Error && e.message ? e.message : "صار خطأ، جرّب مرة ثانية",
});

async function requireRole(roles: ("admin" | "mentor" | "student")[]) {
  const db = await createClient();
  const me = await api.getMyProfile(db);
  // بدون جلسة = انتهت (مثلًا بعد أيام بدون دخول): رسالة توضح شو يعمل، مش «ما إلك صلاحية»
  if (!me) throw new Error("انتهت جلستك. حدّث الصفحة وادخل من جديد.");
  if (!roles.includes(me.role)) throw new Error("ليست لديك صلاحية لهذه العملية");
  return { db, me };
}

const HOME: Record<string, string> = { admin: "/admin", mentor: "/mentor", student: "/student" };
const DEMO_HOME: Record<string, string> = { maria: "/admin", abdulrahman: "/mentor", "sara.a": "/mentor" };

/* ------------------------------ الدخول ------------------------------ */

export async function loginAction(username: string, password: string, next?: string): Promise<Result<{ to: string }>> {
  const u = username.trim().toLowerCase();
  if (DEMO) return { ok: true, to: DEMO_HOME[u] ?? "/student" };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  // منع تخمين كلمات السر: 8 محاولات فاشلة لنفس الاسم خلال 15 دقيقة توقفه مؤقتًا
  if (await loginGuard("check", u, ip)) {
    return { ok: false, error: "محاولات كثيرة. استنى 15 دقيقة وجرّب مرة ثانية، أو تواصل مع مدربك." };
  }
  const db = await createClient();
  try {
    await api.signIn(db, { username: u, password }, INTERNAL_EMAIL_DOMAIN);
  } catch (e) {
    // السبب الحقيقي يظهر في Vercel ← Logs (بدون كلمة السر)
    console.error("[login] failed:", u.includes("@") ? "email" : "username", e instanceof Error ? `${e.name}: ${e.message}` : e, (e as { code?: string })?.code ?? "");
    after(() => loginGuard("fail", u, ip)); // التسجيل بعد الرد — ما نأخّر المستخدم
    return { ok: false, error: "اسم المستخدم أو كلمة السر غير صحيحة" };
  }
  after(() => loginGuard("ok", u, ip));
  try {
    const me = await api.getMyProfile(db);
    const home = HOME[me?.role ?? "student"];
    // next فقط إذا كان مسارًا داخليًا يخص نفس الدور
    const to = next && next.startsWith(home) ? next : home;
    return { ok: true, to };
  } catch (e) {
    console.error("[login] profile:", e instanceof Error ? e.message : e);
    return { ok: false, error: "دخلت، بس ما قدرنا نجيب ملفك. حدّث الصفحة أو تواصل مع الفريق." };
  }
}

/** سجل محاولات الدخول (migration 0006). لو الجدول مش موجود بعد، ما نوقف الدخول. */
async function loginGuard(op: "check" | "fail" | "ok", u: string, ip: string | null): Promise<boolean> {
  try {
    const admin = createAdminClient();
    if (op === "check") {
      const { data, error } = await admin.rpc("login_blocked", { u, client_ip: ip });
      if (error) throw error;
      return data === true;
    }
    const { error } = await admin.rpc("log_login", { u, client_ip: ip, success: op === "ok" });
    if (error) throw error;
  } catch (e) {
    console.warn("[login] guard skipped:", e instanceof Error ? e.message : (e as { message?: string })?.message ?? e);
  }
  return false;
}

export async function logoutAction() {
  if (!DEMO) await api.signOut(await createClient());
  redirect("/login");
}

export async function changePasswordAction(password: string): Promise<Result> {
  if (password.length < 8) return { ok: false, error: "كلمة السر لازم تكون 8 أحرف على الأقل" };
  if (DEMO) return { ok: true };
  try {
    const db = await createClient();
    const { error } = await db.auth.updateUser({ password, data: { must_change_password: false } });
    if (error) throw new Error(error.message);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ الإدارة ------------------------------ */

export async function setApplicationStatusAction(id: string, status: Exclude<ApplicationStatus, "accepted">): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.setApplicationStatus(db, id, status);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// كلمة سر سهلة القراءة على الجوال: كلمة + 4 أرقام
function tempPassword() {
  // كلمة + 6 أرقام: سهلة الكتابة على الجوال وصعبة التخمين (~14 مليون احتمال، ومع حد المحاولات)
  const words = ["qabas", "shoala", "nour", "fikra", "lueba", "najma", "sahm", "qamar", "bahr", "zaytun", "nakhla", "sama", "warda", "tair", "kawkab", "fajr"];
  const n = crypto.getRandomValues(new Uint32Array(2));
  return `${words[n[0] % words.length]}${100000 + (n[1] % 900000)}`;
}

/** قبول طلب = إنشاء حساب الطالب. كلمة السر ترجع مرة واحدة ولا تُحفظ في أي مكان */
export async function approveApplicationAction(input: {
  applicationId: string;
  username: string;
  groupId?: string;
}): Promise<Result<{ username: string; password: string }>> {
  const password = tempPassword();
  const badName = { ok: false as const, error: "اسم المستخدم: حروف إنجليزية صغيرة وأرقام فقط (3–30)" };
  if (DEMO) return /^[a-z0-9_.]{3,30}$/.test(input.username) ? { ok: true, username: input.username, password } : badName;
  const parsed = approveApplicationSchema.safeParse(input);
  if (!parsed.success) return badName;
  const { applicationId, username, groupId } = parsed.data;

  try {
    const { me } = await requireRole(["admin"]); // التحقق من الجلسة، وليس من المدخلات
    const admin = createAdminClient();

    const { data: app } = await admin.from("applications").select("*").eq("id", applicationId).single();
    if (!app) return { ok: false, error: "الطلب غير موجود" };
    if (app.student_id) return { ok: false, error: "هذا الطلب مقبول من قبل" };
    const { data: taken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
    if (taken) return { ok: false, error: "اسم المستخدم مستخدم، اختاري غيره" };

    // trigger handle_new_user ينشئ الـ profile تلقائيًا من user_metadata
    const { data: created, error } = await admin.auth.admin.createUser({
      email: `${username}@${INTERNAL_EMAIL_DOMAIN}`,
      password,
      email_confirm: true,
      user_metadata: { full_name: app.student_name, username, must_change_password: true },
    });
    if (error || !created.user) return { ok: false, error: error?.message ?? "تعذّر إنشاء الحساب" };

    const studentId = created.user.id;
    await admin.from("profiles").update({ grade: app.grade, area: app.area, group_id: groupId ?? null }).eq("id", studentId);
    await admin.from("applications").update({ status: "accepted", student_id: studentId, handled_by: me.id }).eq("id", applicationId);
    revalidatePath("/admin", "layout");
    return { ok: true, username, password };
  } catch (e) {
    return fail(e);
  }
}

export async function markMessageReadAction(id: string, isRead: boolean): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.markMessageRead(db, id, isRead);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ المرشد ------------------------------ */

export async function reviewSubmissionAction(
  submissionId: string,
  status: "reviewed" | "needs_changes",
  feedback: string,
): Promise<Result> {
  if (feedback.trim().length < 2) return { ok: false, error: "اكتب ملاحظة للطالب أولًا" };
  if (DEMO) return { ok: true };
  const v = reviewSchema.safeParse({ submissionId, status, feedback });
  if (!v.success) return { ok: false, error: "تأكد من البيانات" };
  try {
    const { db } = await requireRole(["admin", "mentor"]);
    await api.reviewSubmission(db, v.data);
    revalidatePath("/mentor");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ الطالب ------------------------------ */

export async function saveSubmissionAction(form: FormData): Promise<Result> {
  const title = String(form.get("title") ?? "").trim();
  const url = String(form.get("gameUrl") ?? "").trim();
  if (title.length < 2) return { ok: false, error: "اكتب اسم اللعبة" };
  if (url && !/^https?:\/\/\S+\.\S+/.test(url)) return { ok: false, error: "الرابط يجب أن يبدأ بـ https://" };
  if (DEMO) return { ok: true };
  const v = submissionSchema.safeParse({
    weekId: form.get("weekId"),
    title: form.get("title"),
    gameUrl: form.get("gameUrl") || "",
    description: form.get("description") || "",
  });
  if (!v.success) return { ok: false, error: v.error.issues[0]?.message ?? "تأكد من البيانات" };
  try {
    const { db } = await requireRole(["student"]);
    const cover = form.get("cover");
    if (cover instanceof Blob && cover.size && (cover.size > 2_000_000 || !isImage(cover))) {
      return { ok: false, error: "صورة اللعبة لازم تكون صورة أصغر من 2MB" };
    }
    await api.saveSubmission(db, v.data, cover instanceof Blob && cover.size ? cover : undefined);
    revalidatePath("/student");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function uploadAvatarAction(form: FormData): Promise<Result> {
  const file = form.get("avatar");
  if (!(file instanceof Blob) || !file.size) return { ok: false, error: "اختر صورة" };
  if (file.size > 1_000_000) return { ok: false, error: "الصورة كبيرة، جرّب صورة أصغر" };
  if (!isImage(file)) return { ok: false, error: "الملف لازم يكون صورة" };
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin", "mentor", "student"]);
    await api.uploadAvatar(db, file);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ الأسابيع ------------------------------ */

export async function saveWeekAction(input: {
  id?: string;
  number: number;
  title: string;
  summary: string;
  task: string;
  videoUrl: string;
  published: boolean;
}): Promise<Result<{ id: string }>> {
  const v = weekSchema.safeParse(input);
  if (!v.success) return { ok: false, error: v.error.issues[0]?.message ?? "تأكد من البيانات" };
  if (DEMO) return { ok: true, id: input.id ?? `w-new-${Date.now()}` };
  try {
    const { db } = await requireRole(["admin"]);
    const w = await api.saveWeek(db, v.data);
    revalidatePath("/", "layout");
    return { ok: true, id: w.id };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    return msg.includes("duplicate") ? { ok: false, error: "رقم الأسبوع موجود من قبل" } : fail(e);
  }
}

export async function setWeekPublishedAction(id: string, published: boolean): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.setWeekPublished(db, id, published);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteWeekAction(id: string): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.deleteWeek(db, id);
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ مشاركة ملف الإنجاز ------------------------------ */

/** إظهار ملف الطالب للعامة — فقط بعد موافقة ولي الأمر */
export async function setPortfolioPublicAction(studentId: string, isPublic: boolean): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.adminUpdateProfile(db, studentId, { public_portfolio: isPublic });
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ لوحة عمل الفريق ------------------------------ */

export async function saveTaskAction(input: TaskInput): Promise<Result<{ task: Task }>> {
  const v = taskSchema.safeParse(input);
  if (!v.success) return { ok: false, error: v.error.issues[0]?.message ?? "تأكد من البيانات" };
  if (DEMO) {
    const now = new Date().toISOString();
    const d = v.data;
    return {
      ok: true,
      task: {
        id: d.id ?? `t-new-${Date.now()}`,
        kind: d.kind,
        status: "todo",
        priority: d.priority,
        title: d.title,
        description: d.description || null,
        assignee_id: d.assigneeId || "u-m1",
        created_by: null,
        due_date: d.dueDate || null,
        position: Date.now() / 1000,
        group_id: d.groupId || null,
        week_id: d.weekId || null,
        session_date: d.sessionDate || null,
        present_ids: d.presentIds,
        covered: d.covered || null,
        challenges: d.challenges || null,
        next_steps: d.nextSteps || null,
        photos: [],
        rating: null,
        admin_note: null,
        reviewed_by: null,
        reviewed_at: null,
        created_at: now,
        updated_at: now,
      },
    };
  }
  try {
    const { db, me } = await requireRole(["admin", "mentor"]);
    const task = await api.saveTask(db, me.role === "admin" ? v.data : { ...v.data, assigneeId: undefined }, me.id);
    revalidatePath("/board");
    return { ok: true, task };
  } catch (e) {
    return fail(e);
  }
}

export async function moveTaskAction(id: string, status: TaskStatus, position: number): Promise<Result> {
  if (DEMO) return status === "done" ? { ok: false, error: "الإدارة فقط تعتمد المهمة (من نافذة المراجعة)" } : { ok: true };
  try {
    const { db } = await requireRole(["admin", "mentor"]);
    await api.moveTask(db, id, status, position);
    revalidatePath("/board");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteTaskAction(id: string): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin", "mentor"]);
    await api.deleteTask(db, id);
    revalidatePath("/board");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function addTaskCommentAction(taskId: string, body: string): Promise<Result<{ comment: TaskComment }>> {
  if (!body.trim()) return { ok: false, error: "اكتب الملاحظة" };
  if (DEMO)
    return {
      ok: true,
      comment: { id: `c-${Date.now()}`, task_id: taskId, author_id: null, body: body.trim(), system: false, created_at: new Date().toISOString() },
    };
  try {
    const { db, me } = await requireRole(["admin", "mentor"]);
    const comment = await api.addTaskComment(db, taskId, body, me.id);
    return { ok: true, comment };
  } catch (e) {
    return fail(e);
  }
}

export async function reviewTaskAction(input: TaskReviewInput): Promise<Result> {
  const v = taskReviewSchema.safeParse(input);
  if (!v.success) return { ok: false, error: "اختر تقييمًا من 1 إلى 5" };
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.reviewTask(db, v.data);
    revalidatePath("/board");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** صورة لتقرير الجلسة (مضغوطة في المتصفح). يرجع الرابط للعرض */
export async function uploadTaskPhotoAction(form: FormData): Promise<Result<{ path: string; url: string }>> {
  const taskId = String(form.get("taskId") ?? "");
  const file = form.get("photo");
  if (!(file instanceof Blob) || !file.size) return { ok: false, error: "اختر صورة" };
  if (file.size > 1_500_000) return { ok: false, error: "الصورة كبيرة" };
  if (!isImage(file)) return { ok: false, error: "الملف لازم يكون صورة" };
  if (DEMO) return { ok: true, path: "", url: "" };
  try {
    const { db, me } = await requireRole(["admin", "mentor"]);
    const { data: task } = await db.from("tasks").select("photos").eq("id", taskId).single();
    if (!task) return { ok: false, error: "المهمة غير موجودة" };
    if ((task.photos as string[]).length >= 4) return { ok: false, error: "4 صور كحد أقصى" };
    const path = `${me.id}/${taskId}-${Date.now()}.webp`;
    const up = await db.storage.from("reports").upload(path, file, { contentType: "image/webp" });
    if (up.error) throw new Error(up.error.message);
    await api.setTaskPhotos(db, taskId, [...(task.photos as string[]), path]);
    const { data } = await createAdminClient().storage.from("reports").createSignedUrl(path, 3600);
    revalidatePath("/board");
    return { ok: true, path, url: data?.signedUrl ?? "" };
  } catch (e) {
    return fail(e);
  }
}

export async function removeTaskPhotoAction(taskId: string, index: number): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin", "mentor"]);
    const { data: task } = await db.from("tasks").select("photos").eq("id", taskId).single();
    if (!task) return { ok: false, error: "المهمة غير موجودة" };
    const photos = [...(task.photos as string[])];
    const [removed] = photos.splice(index, 1);
    await api.setTaskPhotos(db, taskId, photos);
    if (removed) await db.storage.from("reports").remove([removed]);
    revalidatePath("/board");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ الشهادات ------------------------------ */

export async function issueCertificateAction(studentId: string, weeksDone: number): Promise<Result<{ code: string }>> {
  // الوضع التجريبي: رمز يدلّ على الطالب حتى تفتح صفحة الشهادة للمعاينة
  if (DEMO) return { ok: true, code: `DEMO-${studentId.toUpperCase()}` };
  try {
    const { db, me } = await requireRole(["admin"]);
    const c = await api.issueCertificate(db, studentId, weeksDone, me.id);
    revalidatePath("/admin/certificates");
    return { ok: true, code: c.code };
  } catch (e) {
    return fail(e);
  }
}

export async function setCertificateRevokedAction(id: string, revoked: boolean): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    await api.setCertificateRevoked(db, id, revoked);
    revalidatePath("/admin/certificates");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ ملخص الأسبوع ------------------------------ */

export async function sendDigestAction(): Promise<Result<{ sent: boolean }>> {
  if (DEMO) return { ok: true, sent: false };
  try {
    const { me } = await requireRole(["admin"]);
    const { getInsightInput } = await import("@/lib/platform/data");
    const { weekDigest } = await import("@/lib/platform/insights");
    const { digestEmail } = await import("@/lib/platform/digest-email");
    const { sendEmail } = await import("@/lib/forms/email");
    const d = weekDigest(await getInsightInput({ ...me, avatar_url: null }));
    const sent = await sendEmail(digestEmail(d));
    return sent ? { ok: true, sent } : { ok: false, error: "مفاتيح Resend غير مضبوطة بعد (SETUP.md الخطوة 2)" };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ معرض الألعاب ------------------------------ */

/** إعجاب الزائر أو إلغاؤه. الزائر يُعرف بمعرّف عشوائي في كوكي — بدون أي بيانات شخصية. */
export async function likeGameAction(id: string): Promise<Result<{ likes: number | null }>> {
  if (!/^[0-9a-z-]{2,40}$/i.test(id)) return { ok: false, error: "لعبة غير معروفة" };
  if (DEMO) return { ok: true, likes: null };
  const jar = await cookies();
  let voter = jar.get("qabas_voter")?.value;
  if (!voter || !/^[0-9a-f]{32}$/.test(voter)) {
    voter = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
    jar.set("qabas_voter", voter, { httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365, path: "/" });
  }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  try {
    const { data, error } = await createAdminClient().rpc("toggle_like", { sub: id, v: voter, client_ip: ip });
    if (error) throw new Error(error.message);
    if (data === null) return { ok: false, error: "ما قدرنا نسجّل الإعجاب، جرّب بعد شوي" };
    return { ok: true, likes: Number(data) };
  } catch (e) {
    console.error("[like]", e instanceof Error ? e.message : e);
    return { ok: false, error: "ما قدرنا نسجّل الإعجاب، جرّب بعد شوي" };
  }
}

/* ------------------------------ الإشعارات ------------------------------ */

export async function getNotificationsAction(demoRole: "admin" | "mentor" | "student" = "student"): Promise<Result<{ items: Notice[] }>> {
  if (DEMO) return { ok: true, items: demoNotices(demoRole) };
  try {
    const db = await createClient();
    const { data, error } = await db
      .from("notifications")
      .select("id, kind, title, body, link, read_at, created_at")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw new Error(error.message);
    return { ok: true, items: (data ?? []) as Notice[] };
  } catch (e) {
    return fail(e);
  }
}

/** بدون ids = تعليم الكل كمقروء */
export async function markNotificationsReadAction(ids?: string[]): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const db = await createClient();
    let q = db.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    if (ids?.length) q = q.in("id", ids);
    const { error } = await q;
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------ أدوات الإدارة ------------------------------ */

/** إنشاء مجموعة أو تعديل اسمها ومدربها */
export async function saveGroupAction(input: { id?: string; name: string; mentorId: string | null }): Promise<Result<{ group: Group }>> {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 60) return { ok: false, error: "اسم المجموعة بين 2 و60 حرفًا" };
  if (DEMO) return { ok: true, group: { id: input.id ?? `g-new-${Date.now()}`, name, mentor_id: input.mentorId, created_at: new Date().toISOString() } };
  try {
    const { db } = await requireRole(["admin"]);
    if (input.mentorId) {
      const { data: m } = await db.from("profiles").select("role").eq("id", input.mentorId).single();
      if (m?.role !== "mentor") return { ok: false, error: "اختاري مدربًا من القائمة" };
    }
    const group = input.id
      ? await api.updateGroup(db, input.id, { name, mentor_id: input.mentorId })
      : await api.createGroup(db, name, input.mentorId ?? undefined);
    revalidatePath("/admin", "layout");
    return { ok: true, group };
  } catch (e) {
    return fail(e);
  }
}

/** نقل طالب لمجموعة أخرى (أو بدون مجموعة) */
export async function setStudentGroupAction(studentId: string, groupId: string | null): Promise<Result> {
  if (DEMO) return { ok: true };
  try {
    const { db } = await requireRole(["admin"]);
    const { data: st } = await db.from("profiles").select("role").eq("id", studentId).single();
    if (st?.role !== "student") return { ok: false, error: "الطالب غير موجود" };
    await api.adminUpdateProfile(db, studentId, { group_id: groupId });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** كلمة سر مؤقتة جديدة لطالب نسيها. ترجع مرة واحدة، ولازم يغيّرها أول ما يدخل. */
export async function resetStudentPasswordAction(studentId: string): Promise<Result<{ password: string; username: string }>> {
  const password = tempPassword();
  if (DEMO) return { ok: true, password, username: "demo" };
  try {
    const { db } = await requireRole(["admin"]);
    const { data: st } = await db.from("profiles").select("role, username").eq("id", studentId).single();
    // للطلاب فقط: حسابات الفريق تُدار من Supabase
    if (st?.role !== "student") return { ok: false, error: "إعادة كلمة السر هنا للطلاب فقط" };
    const admin = createAdminClient();
    const { data: u } = await admin.auth.admin.getUserById(studentId);
    const { error } = await admin.auth.admin.updateUserById(studentId, {
      password,
      user_metadata: { ...(u.user?.user_metadata ?? {}), must_change_password: true },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true, password, username: st.username ?? "" };
  } catch (e) {
    return fail(e);
  }
}
