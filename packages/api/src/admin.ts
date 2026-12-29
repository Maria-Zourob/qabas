import {
  approveApplicationSchema,
  type Application,
  type ApplicationStatus,
  type ApproveApplicationInput,
  type Group,
  type Message,
} from "@qabas/shared";
import { ApiError, unwrap, type Db } from "./client";

export async function listApplications(db: Db, status?: ApplicationStatus) {
  let q = db.from("applications").select("*").order("created_at", { ascending: false });
  if (status) q = q.eq("status", status);
  return unwrap(await q) as Application[];
}

export async function setApplicationStatus(db: Db, id: string, status: Exclude<ApplicationStatus, "accepted">) {
  return unwrap(await db.from("applications").update({ status }).eq("id", id).select().single()) as Application;
}

/**
 * قبول طلب = إنشاء حساب الطالب. يتم في Edge Function لأنه يحتاج service role.
 * يرجع اسم المستخدم وكلمة سر مؤقتة تُرسل لولي الأمر على واتساب (تظهر مرة واحدة فقط).
 */
export async function approveApplication(db: Db, input: ApproveApplicationInput) {
  const v = approveApplicationSchema.parse(input);
  const { data, error } = await db.functions.invoke<{ username: string; password: string; studentId: string }>(
    "approve-application",
    { body: v },
  );
  if (error) throw new ApiError(error.message);
  return data!;
}

export async function listMessages(db: Db, onlyUnread = false) {
  let q = db.from("messages").select("*").order("created_at", { ascending: false });
  if (onlyUnread) q = q.eq("is_read", false);
  return unwrap(await q) as Message[];
}

export async function markMessageRead(db: Db, id: string, isRead = true) {
  unwrap(await db.from("messages").update({ is_read: isRead }).eq("id", id).select().single());
}

export async function listGroups(db: Db) {
  return unwrap(await db.from("groups").select("*").order("name")) as Group[];
}

export async function createGroup(db: Db, name: string, mentorId?: string) {
  return unwrap(await db.from("groups").insert({ name, mentor_id: mentorId ?? null }).select().single()) as Group;
}

/** أرقام سريعة للداشبورد */
export async function getDashboardStats(db: Db) {
  const count = async (table: string, col?: string, val?: unknown) => {
    let q = db.from(table).select("*", { count: "exact", head: true });
    if (col) q = q.eq(col, val as never);
    const { count, error } = await q;
    if (error) throw new ApiError(error.message);
    return count ?? 0;
  };
  const [newApplications, students, pendingReviews, unreadMessages] = await Promise.all([
    count("applications", "status", "new"),
    count("profiles", "role", "student"),
    count("submissions", "status", "submitted"),
    count("messages", "is_read", false),
  ]);
  return { newApplications, students, pendingReviews, unreadMessages };
}

export async function updateGroup(db: Db, id: string, patch: { name?: string; mentor_id?: string | null }) {
  return unwrap(await db.from("groups").update(patch).eq("id", id).select().single()) as Group;
}
