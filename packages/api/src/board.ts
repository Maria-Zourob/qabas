// لوحة عمل الفريق: مهام المدربين وتقارير الجلسات. RLS + triggers في القاعدة تفرض الصلاحيات:
// المدرب يرى ويعدّل مهامه فقط ولا يعتمدها؛ الإدارة كل شيء.
import {
  taskReviewSchema,
  taskSchema,
  type Task,
  type TaskComment,
  type TaskInput,
  type TaskReviewInput,
  type TaskStatus,
} from "@qabas/shared";
import { ApiError, unwrap, type Db } from "./client";

export async function listTasks(db: Db) {
  return unwrap(await db.from("tasks").select("*").order("position")) as Task[];
}

export async function listTaskComments(db: Db, taskId: string) {
  return unwrap(await db.from("task_comments").select("*").eq("task_id", taskId).order("created_at")) as TaskComment[];
}

function toRow(v: TaskInput) {
  return {
    kind: v.kind,
    priority: v.priority,
    title: v.title,
    description: v.description || null,
    due_date: v.dueDate || null,
    group_id: v.groupId || null,
    week_id: v.weekId || null,
    session_date: v.sessionDate || null,
    present_ids: v.presentIds,
    covered: v.covered || null,
    challenges: v.challenges || null,
    next_steps: v.nextSteps || null,
  };
}

/** إنشاء أو تعديل مهمة. assigneeId يُحترم للإدارة فقط (trigger يفرض المدرب نفسه) */
export async function saveTask(db: Db, input: TaskInput, me: string) {
  const v = taskSchema.parse(input);
  const row = toRow(v);
  if (v.id) return unwrap(await db.from("tasks").update(row).eq("id", v.id).select().single()) as Task;
  return unwrap(
    await db
      .from("tasks")
      .insert({ ...row, assignee_id: v.assigneeId || me, created_by: me })
      .select()
      .single(),
  ) as Task;
}

export async function moveTask(db: Db, id: string, status: TaskStatus, position: number) {
  return unwrap(await db.from("tasks").update({ status, position }).eq("id", id).select().single()) as Task;
}

export async function deleteTask(db: Db, id: string) {
  const { error, count } = await db.from("tasks").delete({ count: "exact" }).eq("id", id);
  if (error) throw new ApiError(error.message);
  if (!count) throw new ApiError("لا يمكن حذف هذه المهمة");
}

export async function setTaskPhotos(db: Db, id: string, photos: string[]) {
  return unwrap(await db.from("tasks").update({ photos }).eq("id", id).select().single()) as Task;
}

export async function addTaskComment(db: Db, taskId: string, body: string, me: string) {
  const text = body.trim();
  if (!text) throw new ApiError("اكتب الملاحظة");
  return unwrap(
    await db.from("task_comments").insert({ task_id: taskId, author_id: me, body: text.slice(0, 2000) }).select().single(),
  ) as TaskComment;
}

/** مراجعة الإدارة: تقييم + ملاحظة، ثم اعتماد (مكتمل) أو إرجاع (قيد التنفيذ) */
export async function reviewTask(db: Db, input: TaskReviewInput) {
  const v = taskReviewSchema.parse(input);
  return unwrap(
    await db
      .from("tasks")
      .update({
        rating: v.rating,
        admin_note: v.note || null,
        status: v.decision === "approve" ? "done" : "in_progress",
      })
      .eq("id", v.taskId)
      .select()
      .single(),
  ) as Task;
}
