"use client";
// إنشاء مهمة أو تعديلها. تقرير الجلسة له حقوله الخاصة: التاريخ، المجموعة، الأسبوع، الحضور، وماذا حدث.
import { TASK_KIND_LABELS, TASK_PRIORITY_LABELS, TASK_KINDS, type TaskKind, type TaskPriority } from "@qabas/shared";
import { useEffect, useMemo, useState } from "react";
import { saveTaskAction } from "@/app/(platform)/actions";
import type { BoardTask } from "@/lib/platform/data";
import { Icon, kindIcon, type BoardCtx } from "./ui";

const todayStr = () => new Date().toISOString().slice(0, 10);

export function TaskEditor({
  ctx,
  task,
  initialKind,
  onClose,
  onSaved,
}: {
  ctx: BoardCtx;
  task?: BoardTask;
  initialKind?: TaskKind;
  onClose: () => void;
  onSaved: (t: BoardTask, isNew: boolean) => void;
}) {
  const isAdmin = ctx.me.role === "admin";
  const trainers = ctx.data.people.filter((p) => p.role === "mentor");
  const [kind, setKind] = useState<TaskKind>(task?.kind ?? initialKind ?? "other");
  const [title, setTitle] = useState(task?.title ?? "");
  const [titleTouched, setTitleTouched] = useState(!!task);
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "normal");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [assignee, setAssignee] = useState(task?.assignee_id ?? (isAdmin ? (trainers[0]?.id ?? "") : ctx.me.id));
  const [groupId, setGroupId] = useState(task?.group_id ?? ctx.data.groups.find((g) => g.mentor_id === (task?.assignee_id ?? assignee))?.id ?? ctx.data.groups[0]?.id ?? "");
  const [weekId, setWeekId] = useState(task?.week_id ?? ctx.data.weeks.filter((w) => w.published).at(-1)?.id ?? "");
  const [sessionDate, setSessionDate] = useState(task?.session_date ?? todayStr());
  const students = useMemo(
    () => ctx.data.people.filter((p) => p.role === "student" && p.group_id === groupId),
    [ctx.data.people, groupId],
  );
  const [present, setPresent] = useState<string[]>(task?.present_ids ?? []);
  const [covered, setCovered] = useState(task?.covered ?? "");
  const [challenges, setChallenges] = useState(task?.challenges ?? "");
  const [nextSteps, setNextSteps] = useState(task?.next_steps ?? "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const isReport = kind === "session_report";
  const week = ctx.data.weeks.find((w) => w.id === weekId);
  const group = ctx.data.groups.find((g) => g.id === groupId);

  // عنوان تلقائي لتقرير الجلسة إلى أن يكتب المستخدم عنوانه
  useEffect(() => {
    if (isReport && !titleTouched) setTitle(`تقرير جلسة${week ? ` الأسبوع ${week.number} — ${week.title}` : ""}`);
  }, [isReport, titleTouched, week]);

  // مجموعة جديدة = الكل حاضر افتراضيًا (أسهل: يشيل الغائبين فقط)
  useEffect(() => {
    if (!task || task.group_id !== groupId) setPresent(students.map((s) => s.id));
  }, [groupId, students, task]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function save() {
    setErr("");
    setBusy(true);
    const r = await saveTaskAction({
      id: task?.id,
      kind,
      priority,
      title: title.trim(),
      description,
      assigneeId: isAdmin ? assignee : undefined,
      dueDate: isReport ? "" : dueDate,
      groupId: isReport ? groupId : "",
      weekId: isReport ? weekId : "",
      sessionDate: isReport ? sessionDate : "",
      presentIds: isReport ? present : [],
      covered: isReport ? covered : "",
      challenges: isReport ? challenges : "",
      nextSteps: isReport ? nextSteps : "",
    });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    const saved: BoardTask = {
      ...(task ?? { photos: [], photo_urls: [], comments: 0 }),
      ...r.task,
      // الوضع التجريبي لا يعرف المستخدم الحالي في السيرفر
      assignee_id: r.task.assignee_id === "u-m1" && !isAdmin ? ctx.me.id : r.task.assignee_id,
      status: task?.status ?? r.task.status,
      position: task?.position ?? r.task.position,
      photos: task?.photos ?? [],
      photo_urls: task?.photo_urls ?? [],
    } as BoardTask;
    onSaved(saved, !task);
  }

  return (
    <div className="pf-modal-bg" onClick={onClose}>
      <div className="pf-modal bd-editor" role="dialog" aria-modal="true" aria-labelledby="ed-title" onClick={(e) => e.stopPropagation()}>
        <div className="bd-ed-head">
          <h3 id="ed-title">{task ? "تعديل المهمة" : isReport ? "تقرير جلسة جديد" : "مهمة جديدة"}</h3>
          <button type="button" className="bd-icon-btn" onClick={onClose} aria-label="إغلاق">
            {Icon.close}
          </button>
        </div>

        {!task && (
          <div className="bd-kinds" role="radiogroup" aria-label="نوع المهمة">
            {TASK_KINDS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}>
                {kindIcon(k)} {TASK_KIND_LABELS[k]}
              </button>
            ))}
          </div>
        )}

        <label className="st-field">
          العنوان
          <input
            className="pf-input"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleTouched(true);
            }}
            placeholder={isReport ? "تقرير جلسة الأسبوع 3" : "حضّر أمثلة للأسبوع القادم"}
          />
        </label>

        {isAdmin && (
          <label className="st-field">
            المدرب المسؤول
            <select className="pf-input" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </label>
        )}

        {isReport ? (
          <>
            <div className="bd-ed-row">
              <label className="st-field">
                تاريخ الجلسة
                <input className="pf-input" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
              </label>
              <label className="st-field">
                المجموعة
                <select className="pf-input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                  {ctx.data.groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="st-field">
                الأسبوع
                <select className="pf-input" value={weekId} onChange={(e) => setWeekId(e.target.value)}>
                  <option value="">—</option>
                  {ctx.data.weeks.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.number}. {w.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="bd-attend-edit">
              <legend>
                الحضور{group ? ` — ${group.name}` : ""} <span>{present.length} من {students.length}</span>
              </legend>
              {students.length ? (
                <div>
                  {students.map((s) => {
                    const on = present.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => setPresent((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))}
                      >
                        {on ? Icon.check : Icon.close} {s.full_name}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="pf-muted" style={{ margin: 0 }}>
                  لا طلاب في هذه المجموعة بعد.
                </p>
              )}
            </fieldset>

            <label className="st-field">
              ماذا أنجزنا في الجلسة؟
              <textarea className="pf-textarea" rows={3} value={covered} onChange={(e) => setCovered(e.target.value)} />
            </label>
            <div className="bd-ed-row">
              <label className="st-field">
                التحديات
                <textarea className="pf-textarea" rows={2} value={challenges} onChange={(e) => setChallenges(e.target.value)} placeholder="الكهرباء، النت، غياب…" />
              </label>
              <label className="st-field">
                الخطوة القادمة
                <textarea className="pf-textarea" rows={2} value={nextSteps} onChange={(e) => setNextSteps(e.target.value)} />
              </label>
            </div>
            {!task && <p className="pf-muted" style={{ margin: 0 }}>الصور تضيفها من البطاقة بعد الحفظ (حتى 4 صور).</p>}
          </>
        ) : (
          <>
            <label className="st-field">
              التفاصيل
              <textarea className="pf-textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <div className="bd-ed-row">
              <label className="st-field">
                موعد التسليم
                <input className="pf-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
              <label className="st-field">
                الأولوية
                <select className="pf-input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                  {Object.entries(TASK_PRIORITY_LABELS).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </>
        )}

        {err && (
          <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
            {err}
          </p>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button type="button" className="pf-btn ghost" onClick={onClose}>
            إلغاء
          </button>
          <button type="button" className="pf-btn primary" disabled={busy || title.trim().length < 2} onClick={save}>
            {busy ? "جارٍ الحفظ…" : task ? "حفظ" : "إضافة"}
          </button>
        </div>
      </div>
    </div>
  );
}
