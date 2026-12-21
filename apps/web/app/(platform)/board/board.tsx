"use client";
// لوحة عمل الفريق (Kanban): أربعة أعمدة، سحب وإفلات، فلاتر، وفتح البطاقة للتفاصيل والملاحظات والمراجعة.
// كل تغيير يمرّ عبر actions.ts، والقاعدة (RLS + triggers) هي الحارس: المدرب لا يعتمد ولا يعدّل بعد الاعتماد.
import { TASK_KIND_LABELS, TASK_STATUS_LABELS, TASK_STATUSES, type TaskComment, type TaskKind, type TaskStatus } from "@qabas/shared";
import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import { moveTaskAction } from "@/app/(platform)/actions";
import type { BoardData, BoardTask } from "@/lib/platform/data";
import { TaskDrawer } from "./task-drawer";
import { TaskEditor } from "./task-editor";
import { Flames, fmtDay, Icon, isOverdue, kindIcon, type BoardCtx, type Viewer } from "./ui";

export function Board({ me, data }: { me: Viewer; data: BoardData }) {
  const isAdmin = me.role === "admin";
  const [tasks, setTasks] = useState<BoardTask[]>(data.tasks);
  const [comments, setComments] = useState<TaskComment[]>(data.comments);
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ task?: BoardTask; kind?: TaskKind } | null>(null);
  const [trainer, setTrainer] = useState("");
  const [kind, setKind] = useState<TaskKind | "">("");
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<{ col: TaskStatus; before: string | null } | null>(null);

  const people = useMemo(() => new Map(data.people.map((p) => [p.id, p])), [data.people]);
  const nameOf = useCallback(
    (id: string | null) => (id ? (people.get(id)?.full_name ?? (id === me.id ? me.name : "الإدارة")) : "الإدارة"),
    [people, me],
  );
  const trainers = data.people.filter((p) => p.role === "mentor");

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const shown = tasks.filter(
    (t) =>
      (!trainer || t.assignee_id === trainer) &&
      (!kind || t.kind === kind) &&
      (!q || t.title.includes(q) || (t.description ?? "").includes(q) || (t.covered ?? "").includes(q)),
  );
  const columns = TASK_STATUSES.map((s) => ({
    status: s,
    items: shown.filter((t) => t.status === s).sort((a, b) => a.position - b.position),
  }));

  const waiting = tasks.filter((t) => t.status === "in_review").length;
  const overdue = tasks.filter(isOverdue).length;
  const rated = tasks.filter((t) => t.rating);
  const avg = rated.length ? rated.reduce((a, t) => a + (t.rating ?? 0), 0) / rated.length : 0;
  const reports = tasks.filter((t) => t.kind === "session_report");

  const patch = (id: string, p: Partial<BoardTask>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
  const logLocal = (taskId: string, body: string) =>
    setComments((cs) => [
      ...cs,
      { id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, task_id: taskId, author_id: me.id, body, system: true, created_at: new Date().toISOString() },
    ]);

  /** نقل بطاقة لعمود (ومكان) جديد */
  async function move(id: string, status: TaskStatus, before: string | null) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    if (t.status === "done" && !isAdmin) return setToast("المهمة معتمدة ومقفلة");
    if (status === "done") {
      if (!isAdmin) return setToast("الإدارة فقط تعتمد المهمة — انقلها إلى «بانتظار المراجعة»");
      if (t.status !== "done") {
        setOpenId(id);
        return setToast("قيّم المهمة ثم اضغط «اعتماد»");
      }
    }
    const col = tasks.filter((x) => x.status === status && x.id !== id).sort((a, b) => a.position - b.position);
    const idx = before ? col.findIndex((x) => x.id === before) : col.length;
    const prev = col[idx - 1]?.position;
    const next = col[idx]?.position;
    const position = prev == null && next == null ? Date.now() / 1000 : prev == null ? next! - 1 : next == null ? prev + 1 : (prev + next) / 2;
    const old = { status: t.status, position: t.position };
    patch(id, { status, position });
    const r = await moveTaskAction(id, status, position);
    if (!r.ok) {
      patch(id, old);
      setToast(r.error);
    } else if (status !== old.status) logLocal(id, `نقل المهمة إلى «${TASK_STATUS_LABELS[status]}»`);
  }

  // ---------- السحب والإفلات ----------
  function onDragOver(e: DragEvent, col: TaskStatus) {
    if (!dragId) return;
    e.preventDefault();
    const cards = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>("[data-card]")].filter(
      (c) => c.dataset.card !== dragId,
    );
    const before = cards.find((c) => {
      const r = c.getBoundingClientRect();
      return e.clientY < r.top + r.height / 2;
    });
    setOver({ col, before: before?.dataset.card ?? null });
  }
  function onDrop(e: DragEvent, col: TaskStatus) {
    e.preventDefault();
    if (dragId) void move(dragId, col, over?.col === col ? over.before : null);
    setDragId(null);
    setOver(null);
  }

  const open = tasks.find((t) => t.id === openId) ?? null;
  const ctx: BoardCtx = { me, data, nameOf };

  return (
    <div className="bd">
      {/* ملخص سريع */}
      <div className="bd-summary">
        <div className={`bd-sum${waiting ? " hot" : ""}`}>
          <b>{waiting}</b>
          <span>{isAdmin ? "بانتظار مراجعتك" : "أُرسلت للمراجعة"}</span>
        </div>
        <div className={`bd-sum${overdue ? " warn" : ""}`}>
          <b>{overdue}</b>
          <span>متأخرة عن موعدها</span>
        </div>
        <div className="bd-sum">
          <b>{reports.length}</b>
          <span>تقارير جلسات</span>
        </div>
        <div className="bd-sum">
          <b>{avg ? avg.toFixed(1) : "—"}</b>
          <span>متوسط التقييم</span>
        </div>
      </div>

      {/* الأدوات */}
      <div className="bd-tools">
        <div className="bd-tools-actions">
          <button type="button" className="pf-btn flame" onClick={() => setEditing({ kind: "session_report" })}>
            + تقرير جلسة
          </button>
          <button type="button" className="pf-btn" onClick={() => setEditing({ kind: isAdmin ? "prep" : "other" })}>
            + مهمة
          </button>
        </div>
        <div className="bd-filters">
          <input className="pf-input" placeholder="بحث…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في المهام" />
          {isAdmin && (
            <select className="pf-select" value={trainer} onChange={(e) => setTrainer(e.target.value)} aria-label="المدرب">
              <option value="">كل المدربين</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          )}
          <select className="pf-select" value={kind} onChange={(e) => setKind(e.target.value as TaskKind | "")} aria-label="النوع">
            <option value="">كل الأنواع</option>
            {Object.entries(TASK_KIND_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* الأعمدة */}
      <div className="bd-cols">
        {columns.map(({ status, items }) => (
          <section
            key={status}
            className={`bd-col c-${status}${over?.col === status ? " over" : ""}`}
            onDragOver={(e) => onDragOver(e, status)}
            onDragLeave={(e) => {
              if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setOver(null);
            }}
            onDrop={(e) => onDrop(e, status)}
            aria-label={TASK_STATUS_LABELS[status]}
          >
            <header>
              <span className="dot" />
              {TASK_STATUS_LABELS[status]}
              <span className="n">{items.length}</span>
            </header>
            <div className="bd-list">
              {items.map((t) => (
                <div key={t.id} style={{ display: "contents" }}>
                  {over?.col === status && over.before === t.id && dragId !== t.id && <div className="bd-ghost" />}
                  <Card
                    t={t}
                    ctx={ctx}
                    comments={comments.filter((c) => c.task_id === t.id && !c.system).length}
                    dragging={dragId === t.id}
                    onOpen={() => setOpenId(t.id)}
                    onDragStart={() => setDragId(t.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOver(null);
                    }}
                  />
                </div>
              ))}
              {over?.col === status && over.before === null && dragId && <div className="bd-ghost" />}
              {!items.length && !dragId && <div className="bd-empty">{status === "todo" ? "لا مهام مخطّطة" : "—"}</div>}
            </div>
          </section>
        ))}
      </div>

      {open && (
        <TaskDrawer
          key={open.id}
          task={open}
          ctx={ctx}
          comments={comments.filter((c) => c.task_id === open.id)}
          onClose={() => setOpenId(null)}
          onMove={(s) => move(open.id, s, null)}
          onPatch={(p) => patch(open.id, p)}
          onComment={(c) => setComments((cs) => [...cs, c])}
          onLog={(body) => logLocal(open.id, body)}
          onDeleted={() => {
            setTasks((ts) => ts.filter((t) => t.id !== open.id));
            setOpenId(null);
            setToast("حُذفت المهمة");
          }}
          onEdit={() => setEditing({ task: open })}
          onToast={setToast}
        />
      )}

      {editing && (
        <TaskEditor
          ctx={ctx}
          task={editing.task}
          initialKind={editing.kind}
          onClose={() => setEditing(null)}
          onSaved={(t, isNew) => {
            if (isNew) {
              setTasks((ts) => [...ts, t]);
              logLocal(t.id, "أنشأ المهمة");
            } else patch(t.id, t);
            setEditing(null);
            setToast(isNew ? "أُضيفت المهمة إلى «مخطّط»" : "حُفظت التعديلات");
          }}
        />
      )}

      <div className="bd-toast" role="status" data-show={!!toast}>
        {toast}
      </div>
    </div>
  );
}

function Card({
  t,
  ctx,
  comments,
  dragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  t: BoardTask;
  ctx: BoardCtx;
  comments: number;
  dragging: boolean;
  onOpen: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const locked = t.status === "done" && ctx.me.role !== "admin";
  const group = ctx.data.groups.find((g) => g.id === t.group_id);
  const groupSize = ctx.data.people.filter((p) => p.role === "student" && p.group_id === t.group_id).length;
  const late = isOverdue(t);
  return (
    <article
      className={`bd-card k-${t.kind}${dragging ? " dragging" : ""}${late ? " late" : ""}`}
      data-card={t.id}
      draggable={!locked}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", t.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      tabIndex={0}
      role="button"
      aria-label={`${TASK_KIND_LABELS[t.kind]}: ${t.title}`}
    >
      <div className="bd-card-top">
        <span className="bd-kind">
          {kindIcon(t.kind)} {TASK_KIND_LABELS[t.kind]}
        </span>
        {t.priority === "high" && <span className="bd-prio">عاجل</span>}
      </div>
      <h3>{t.title}</h3>
      {t.kind === "session_report" && (group || t.session_date) && (
        <p className="bd-sub">
          {group?.name}
          {t.session_date ? ` · ${fmtDay(t.session_date)}` : ""}
        </p>
      )}
      <div className="bd-meta">
        {ctx.me.role === "admin" && (
          <span className="bd-who" title={ctx.nameOf(t.assignee_id)}>
            {ctx.nameOf(t.assignee_id).charAt(0)}
          </span>
        )}
        {t.kind === "session_report" && groupSize > 0 && (
          <span title="الحضور">
            {Icon.people} {t.present_ids.length}/{groupSize}
          </span>
        )}
        {t.due_date && t.status !== "done" && (
          <span className={late ? "late" : ""} title="موعد التسليم">
            {Icon.clock} {fmtDay(t.due_date)}
          </span>
        )}
        {comments > 0 && (
          <span title="ملاحظات">
            {Icon.chat} {comments}
          </span>
        )}
        {t.photos.length > 0 && (
          <span title="صور">
            {Icon.photo} {t.photos.length}
          </span>
        )}
        {locked && <span title="معتمدة">{Icon.lock}</span>}
        {t.rating ? <Flames value={t.rating} size={13} /> : null}
      </div>
    </article>
  );
}
