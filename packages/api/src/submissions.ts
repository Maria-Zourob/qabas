import { reviewSchema, submissionSchema, weekSchema, type WeekInput, type ReviewInput, type Submission, type SubmissionInput, type Week } from "@qabas/shared";
import { ApiError, unwrap, type Db } from "./client";

export async function listWeeks(db: Db) {
  return unwrap(await db.from("weeks").select("*").order("number")) as Week[];
}

/** إضافة أسبوع أو تعديله (الإدارة فقط — RLS) */
export async function saveWeek(db: Db, input: WeekInput) {
  const v = weekSchema.parse(input);
  const row = {
    number: v.number,
    title: v.title,
    summary: v.summary || null,
    task: v.task || null,
    video_url: v.videoUrl || null,
    published: v.published,
  };
  const q = v.id ? db.from("weeks").update(row).eq("id", v.id) : db.from("weeks").insert(row);
  return unwrap(await q.select().single()) as Week;
}

export async function setWeekPublished(db: Db, id: string, published: boolean) {
  return unwrap(await db.from("weeks").update({ published }).eq("id", id).select().single()) as Week;
}

/** حذف أسبوع — مرفوض إذا فيه تسليمات (الحذف في القاعدة يحذف التسليمات معه، فنمنعه هنا) */
export async function deleteWeek(db: Db, id: string) {
  const { count, error: cErr } = await db.from("submissions").select("id", { count: "exact", head: true }).eq("week_id", id);
  if (cErr) throw new ApiError(cErr.message);
  if (count) throw new ApiError("لا يمكن حذف أسبوع فيه تسليمات — أخفيه بإلغاء النشر بدلًا من الحذف");
  const { error } = await db.from("weeks").delete().eq("id", id);
  if (error) throw new ApiError(error.message);
}

export async function listMySubmissions(db: Db) {
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) throw new ApiError("سجّل الدخول أولًا");
  return unwrap(
    await db.from("submissions").select("*, week:weeks(number,title)").eq("student_id", auth.user.id).order("created_at"),
  ) as (Submission & { week: Pick<Week, "number" | "title"> })[];
}

/** إنشاء أو تعديل تسليم الطالب لأسبوع معيّن */
export async function saveSubmission(db: Db, input: SubmissionInput, cover?: Blob) {
  const v = submissionSchema.parse(input);
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) throw new ApiError("سجّل الدخول أولًا");

  let cover_path: string | undefined;
  if (cover) {
    cover_path = `${auth.user.id}/${v.weekId}-${Date.now()}.webp`;
    unwrap(await db.storage.from("submissions").upload(cover_path, cover, { contentType: "image/webp" }));
  }

  const row = {
    student_id: auth.user.id,
    week_id: v.weekId,
    title: v.title,
    game_url: v.gameUrl || null,
    description: v.description || null,
    ...(cover_path ? { cover_path } : {}),
  };
  return unwrap(
    await db.from("submissions").upsert(row, { onConflict: "student_id,week_id" }).select().single(),
  ) as Submission;
}

// ---- المرشد والإدارة ----
/** RLS تتكفّل بأن المرشد يرى طلاب مجموعته فقط */
export async function listSubmissionsForReview(db: Db, filter?: { status?: Submission["status"]; weekId?: string }) {
  let q = db
    .from("submissions")
    .select("*, week:weeks(number,title), student:profiles!submissions_student_id_fkey(id,full_name,username,avatar_path)")
    .order("updated_at", { ascending: false });
  if (filter?.status) q = q.eq("status", filter.status);
  if (filter?.weekId) q = q.eq("week_id", filter.weekId);
  return unwrap(await q);
}

export async function reviewSubmission(db: Db, input: ReviewInput) {
  const v = reviewSchema.parse(input);
  return unwrap(
    await db
      .from("submissions")
      .update({ status: v.status, mentor_feedback: v.feedback })
      .eq("id", v.submissionId)
      .select()
      .single(),
  ) as Submission;
}
