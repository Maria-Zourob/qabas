"use client";
// تفاصيل المهمة: التقرير والحضور والصور، مراجعة الإدارة (تقييم + اعتماد/إرجاع)، والملاحظات مع سجل الحركة
import {
  TASK_KIND_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TASK_STATUSES,
  type TaskComment,
  type TaskStatus,
} from "@qabas/shared";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  addTaskCommentAction,
  deleteTaskAction,
  removeTaskPhotoAction,
  reviewTaskAction,
  uploadTaskPhotoAction,
} from "@/app/(platform)/actions";
import type { BoardTask } from "@/lib/platform/data";
import { Flames, fmtDay, fmtWhen, Icon, isOverdue, kindIcon, type BoardCtx } from "./ui";

async function compress(file: File, max = 1400): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("compress"))), "image/webp", 0.8));
}

export function TaskDrawer({
  task: t,
  ctx,
  comments,
  onClose,
  onMove,
  onPatch,
  onComment,
  onLog,
  onDeleted,
  onEdit,
  onToast,
}: {
  task: BoardTask;
  ctx: BoardCtx;
  comments: TaskComment[];
  onClose: () => void;
  onMove: (s: TaskStatus) => void;
  onPatch: (p: Partial<BoardTask>) => void;
  onComment: (c: TaskComment) => void;
  onLog: (body: string) => void;
  onDeleted: () => void;
  onEdit: () => void;
  onToast: (m: string) => void;
}) {
  const isAdmin = ctx.me.role === "admin";
  const locked = t.status === "done" && !isAdmin;
  const group = ctx.data.groups.find((g) => g.id === t.group_id);
  const week = ctx.data.weeks.find((w) => w.id === t.week_id);
  const students = ctx.data.people.filter((p) => p.role === "student" && p.group_id === t.group_id);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(t.rating ?? 0);
  const [adminNote, setAdminNote] = useState(t.admin_note ?? "");
  const [reviewing, setReviewing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const logEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // عند إضافة ملاحظة جديدة فقط (وليس عند الفتح) ننزل لآخر السجل
  const seen = useRef(comments.length);
  useEffect(() => {
    if (comments.length > seen.current) logEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    seen.current = comments.length;
  }, [comments.length]);

  async function sendNote(e: FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    const r = await addTaskCommentAction(t.id, note);
    setBusy(false);
    if (!r.ok) return onToast(r.error);
    onComment({ ...r.comment, author_id: r.comment.author_id ?? ctx.me.id });
    setNote("");
  }

  async function review(decision: "approve" | "return") {
    if (!rating) return onToast("اختر تقييمًا من 1 إلى 5 شعلات");
    if (decision === "return" && !adminNote.trim()) return onToast("اكتب للمدرب ما المطلوب تعديله");
    setReviewing(true);
    const r = await reviewTaskAction({ taskId: t.id, rating, note: adminNote, decision });
    setReviewing(false);
    if (!r.ok) return onToast(r.error);
    const status: TaskStatus = decision === "approve" ? "done" : "in_progress";
    onPatch({ rating, admin_note: adminNote || null, status, reviewed_at: new Date().toISOString() });
    onLog(`قيّم المهمة ${rating} من 5`);
    onLog(`نقل المهمة إلى «${TASK_STATUS_LABELS[status]}»`);
    onToast(decision === "approve" ? "اعتُمدت المهمة ✓" : "أُرجعت للمدرب مع ملاحظتك");
  }

  async function remove() {
    if (!window.confirm(`حذف «${t.title}» نهائيًا؟`)) return;
    const r = await deleteTaskAction(t.id);
    if (!r.ok) return onToast(r.error);
    onDeleted();
  }

  async function addPhoto(f: File) {
    if (t.photos.length >= 4) return onToast("4 صور كحد أقصى");
    const blob = await compress(f);
    const fd = new FormData();
    fd.set("taskId", t.id);
    fd.set("photo", blob, "photo.webp");
    const local = URL.createObjectURL(blob);
    const r = await uploadTaskPhotoAction(fd);
    if (!r.ok) return onToast(r.error);
    onPatch({ photos: [...t.photos, r.path || local], photo_urls: [...t.photo_urls, r.url || local] });
  }

  async function removePhoto(i: number) {
    const r = await removeTaskPhotoAction(t.id, i);
    if (!r.ok) return onToast(r.error);
    onPatch({ photos: t.photos.filter((_, k) => k !== i), photo_urls: t.photo_urls.filter((_, k) => k !== i) });
  }

  const canEdit = !locked && (isAdmin || t.assignee_id === ctx.me.id);
  const canDelete = canEdit && t.status !== "done";
  const moveTargets = TASK_STATUSES.filter((s) => s !== t.status && (isAdmin ? s !== "done" : s !== "done"));

  return (
    <div className="bd-drawer-bg" onClick={onClose}>
      <div
        ref={panel}
        className="bd-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bd-dh">
          <span className={`bd-kind k-${t.kind}`}>
            {kindIcon(t.kind)} {TASK_KIND_LABELS[t.kind]}
          </span>
          <span className={`bd-status s-${t.status}`}>{TASK_STATUS_LABELS[t.status]}</span>
          <span style={{ flex: 1 }} />
          {canEdit && (
            <button type="button" className="bd-icon-btn" onClick={onEdit} aria-label="تعديل">
              {Icon.edit}
            </button>
          )}
          {canDelete && (
            <button type="button" className="bd-icon-btn" onClick={remove} aria-label="حذف">
              {Icon.trash}
            </button>
          )}
          <button type="button" className="bd-icon-btn" onClick={onClose} aria-label="إغلاق">
            {Icon.close}
          </button>
        </header>

        <div className="bd-dbody">
          <h2 id="task-title">{t.title}</h2>

          <dl className="bd-facts">
            <div>
              <dt>المدرب</dt>
              <dd>{ctx.nameOf(t.assignee_id)}</dd>
            </div>
            {t.kind === "session_report" ? (
              <>
                <div>
                  <dt>الجلسة</dt>
                  <dd>
                    {fmtDay(t.session_date) || "—"}
                    {week ? ` · الأسبوع ${week.number}` : ""}
                  </dd>
                </div>
                <div>
                  <dt>المجموعة</dt>
                  <dd>{group?.name ?? "—"}</dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt>الأولوية</dt>
                  <dd className={`prio-${t.priority}`}>{TASK_PRIORITY_LABELS[t.priority]}</dd>
                </div>
                <div>
                  <dt>الموعد</dt>
                  <dd className={isOverdue(t) ? "late" : ""}>{fmtDay(t.due_date) || "بدون موعد"}</dd>
                </div>
              </>
            )}
          </dl>

          {/* نقل سريع (للجوال خصوصًا) */}
          {!locked && (
            <div className="bd-move">
              <span>انقل إلى</span>
              {moveTargets.map((s) => (
                <button key={s} type="button" className={`bd-move-btn s-${s}`} onClick={() => onMove(s)}>
                  {TASK_STATUS_LABELS[s]}
                </button>
              ))}
              {!isAdmin && t.status !== "in_review" && (
                <span className="bd-hint">لما تخلص، أرسلها «بانتظار المراجعة»</span>
              )}
            </div>
          )}
          {locked && (
            <p className="bd-locked">
              {Icon.lock} معتمدة من الإدارة — لا يمكن تعديلها
            </p>
          )}

          {t.description && <p className="bd-text">{t.description}</p>}

          {t.kind === "session_report" && (
            <>
              {students.length > 0 && (
                <section className="bd-sec">
                  <h4>
                    الحضور <span>{t.present_ids.length} من {students.length}</span>
                  </h4>
                  <ul className="bd-attend">
                    {students.map((s) => {
                      const here = t.present_ids.includes(s.id);
                      return (
                        <li key={s.id} className={here ? "here" : "away"}>
                          {here ? Icon.check : Icon.close} {s.full_name}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
              {[
                ["ماذا أنجزنا", t.covered],
                ["التحديات", t.challenges],
                ["الخطوة القادمة", t.next_steps],
              ].map(([h, v]) =>
                v ? (
                  <section key={h} className="bd-sec">
                    <h4>{h}</h4>
                    <p className="bd-text">{v}</p>
                  </section>
                ) : null,
              )}
            </>
          )}

          {/* الصور */}
          {(t.photo_urls.length > 0 || (canEdit && t.kind === "session_report")) && (
            <section className="bd-sec">
              <h4>
                صور <span>{t.photos.length}/4</span>
              </h4>
              <div className="bd-photos">
                {t.photo_urls.map((u, i) => (
                  <figure key={i}>
                    <a href={u} target="_blank" rel="noreferrer">
                      <img src={u} alt={`صورة ${i + 1} من الجلسة`} />
                    </a>
                    {canEdit && (
                      <button type="button" onClick={() => removePhoto(i)} aria-label="حذف الصورة">
                        {Icon.close}
                      </button>
                    )}
                  </figure>
                ))}
                {canEdit && t.photos.length < 4 && (
                  <label className="bd-photo-add">
                    {Icon.photo}
                    <span>أضف صورة</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void addPhoto(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </section>
          )}

          {/* المراجعة */}
          {(t.rating || (isAdmin && t.status !== "todo")) && (
            <section className="bd-review">
              <h4>مراجعة الإدارة</h4>
              {isAdmin && t.status !== "done" ? (
                <>
                  <Flames value={rating} size={26} onPick={setRating} />
                  <textarea
                    className="pf-textarea"
                    rows={3}
                    placeholder="ملاحظتك للمدرب: ما الجيد؟ وما المطلوب تعديله إن وُجد؟"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                  />
                  <div className="bd-review-actions">
                    <button type="button" className="pf-btn primary" disabled={reviewing} onClick={() => review("approve")}>
                      {Icon.check} اعتماد
                    </button>
                    <button type="button" className="pf-btn" disabled={reviewing} onClick={() => review("return")}>
                      إرجاع للتعديل
                    </button>
                  </div>
                </>
              ) : t.rating ? (
                <>
                  <Flames value={t.rating} size={22} />
                  {t.admin_note && <p className="bd-text">{t.admin_note}</p>}
                  {isAdmin && t.status === "done" && (
                    <button type="button" className="pf-btn sm ghost" onClick={() => onMove("in_progress")}>
                      إعادة فتح المهمة
                    </button>
                  )}
                </>
              ) : null}
            </section>
          )}

          {/* الملاحظات + سجل الحركة */}
          <section className="bd-sec">
            <h4>الملاحظات والنشاط</h4>
            <ol className="bd-log">
              {comments.map((c) =>
                c.system ? (
                  <li key={c.id} className="sys">
                    {Icon.dot}
                    <span>
                      <b>{ctx.nameOf(c.author_id)}</b> {c.body}
                    </span>
                    <time>{fmtWhen(c.created_at)}</time>
                  </li>
                ) : (
                  <li key={c.id} className={`note${c.author_id === ctx.me.id ? " mine" : ""}`}>
                    <div>
                      <b>{c.author_id === ctx.me.id ? "أنت" : ctx.nameOf(c.author_id)}</b>
                      <time>{fmtWhen(c.created_at)}</time>
                    </div>
                    <p>{c.body}</p>
                  </li>
                ),
              )}
              <div ref={logEnd} />
            </ol>
            <form className="bd-note-form" onSubmit={sendNote}>
              <textarea
                className="pf-textarea"
                rows={2}
                placeholder="اكتب ملاحظة…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void sendNote(e);
                }}
              />
              <button type="submit" className="pf-btn primary sm" disabled={busy || !note.trim()}>
                إرسال
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
