"use client";
// إدارة الأسابيع: إضافة، تعديل، نشر/إخفاء، وحذف (فقط إذا لا توجد تسليمات)
import type { Week } from "@qabas/shared";
import { useState } from "react";
import { deleteWeekAction, saveWeekAction, setWeekPublishedAction } from "@/app/(platform)/actions";

const subsLabel = (n: number) =>
  n === 0 ? "لا تسليمات بعد" : n === 1 ? "تسليم واحد" : n === 2 ? "تسليمان" : n <= 10 ? `${n} تسليمات` : `${n} تسليمًا`;

type Draft = { id?: string; number: number; title: string; summary: string; task: string; videoUrl: string; published: boolean };

const toDraft = (w: Week): Draft => ({
  id: w.id,
  number: w.number,
  title: w.title,
  summary: w.summary ?? "",
  task: w.task ?? "",
  videoUrl: w.video_url ?? "",
  published: w.published,
});

export function WeeksEditor({ initial, counts }: { initial: Week[]; counts: Record<string, number> }) {
  const [weeks, setWeeks] = useState(() => [...initial].sort((a, b) => a.number - b.number));
  const [editing, setEditing] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const nextNumber = (weeks.at(-1)?.number ?? 0) + 1;

  async function togglePublish(w: Week) {
    const published = !w.published;
    setWeeks((ws) => ws.map((x) => (x.id === w.id ? { ...x, published } : x)));
    const r = await setWeekPublishedAction(w.id, published);
    if (!r.ok) {
      setWeeks((ws) => ws.map((x) => (x.id === w.id ? { ...x, published: !published } : x)));
      setError(r.error);
    } else setError("");
  }

  async function remove(w: Week) {
    if (!window.confirm(`حذف «الأسبوع ${w.number}: ${w.title}» نهائيًا؟`)) return;
    const r = await deleteWeekAction(w.id);
    if (!r.ok) return setError(r.error);
    setError("");
    setWeeks((ws) => ws.filter((x) => x.id !== w.id));
  }

  return (
    <>
      {error && (
        <p role="alert" className="pf-note" style={{ margin: 0, borderColor: "#B42318" }}>
          {error}
        </p>
      )}

      <ol className="wk-list">
        {weeks.map((w) =>
          editing?.id === w.id ? (
            <li key={w.id}>
              <WeekForm
                draft={editing}
                taken={weeks.filter((x) => x.id !== w.id).map((x) => x.number)}
                onCancel={() => setEditing(null)}
                onSaved={(saved) => {
                  setWeeks((ws) => ws.map((x) => (x.id === w.id ? { ...x, ...saved } : x)).sort((a, b) => a.number - b.number));
                  setEditing(null);
                }}
              />
            </li>
          ) : (
            <li key={w.id} className="pf-card wk-card" data-published={w.published}>
              <span className="wk-num">{w.number}</span>
              <div className="wk-body">
                <div className="wk-title">
                  <b>{w.title}</b>
                  <span className={`pf-badge ${w.published ? "b-reviewed" : "b-waitlisted"}`}>{w.published ? "منشور" : "مسودة"}</span>
                </div>
                {w.summary && <p>{w.summary}</p>}
                {w.task && (
                  <p className="wk-task">
                    <b>المهمة:</b> {w.task}
                  </p>
                )}
                <span className="pf-muted">{subsLabel(counts[w.id] ?? 0)}</span>
              </div>
              <div className="wk-actions">
                <button
                  type="button"
                  role="switch"
                  aria-checked={w.published}
                  aria-label={`نشر الأسبوع ${w.number}`}
                  className="wk-switch"
                  onClick={() => togglePublish(w)}
                >
                  <span />
                </button>
                <button type="button" className="pf-btn sm" onClick={() => setEditing(toDraft(w))}>
                  تعديل
                </button>
                {!counts[w.id] && (
                  <button type="button" className="pf-btn sm ghost" onClick={() => remove(w)}>
                    حذف
                  </button>
                )}
              </div>
            </li>
          ),
        )}
        {editing && !editing.id && (
          <li>
            <WeekForm
              draft={editing}
              taken={weeks.map((x) => x.number)}
              onCancel={() => setEditing(null)}
              onSaved={(saved) => {
                setWeeks((ws) => [...ws, { ...saved, created_at: new Date().toISOString() } as Week].sort((a, b) => a.number - b.number));
                setEditing(null);
              }}
            />
          </li>
        )}
      </ol>

      {!editing && (
        <button
          type="button"
          className="pf-btn primary"
          style={{ alignSelf: "flex-start" }}
          onClick={() => setEditing({ number: nextNumber, title: "", summary: "", task: "", videoUrl: "", published: false })}
        >
          + أسبوع جديد
        </button>
      )}
    </>
  );
}

function WeekForm({
  draft,
  taken,
  onCancel,
  onSaved,
}: {
  draft: Draft;
  taken: number[];
  onCancel: () => void;
  onSaved: (w: Omit<Week, "created_at">) => void;
}) {
  const [d, setD] = useState(draft);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  async function save() {
    if (taken.includes(d.number)) return setErr(`الأسبوع ${d.number} موجود من قبل`);
    setBusy(true);
    const r = await saveWeekAction(d);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    onSaved({
      id: r.id,
      number: d.number,
      title: d.title.trim(),
      summary: d.summary.trim() || null,
      task: d.task.trim() || null,
      video_url: d.videoUrl.trim() || null,
      published: d.published,
    });
  }

  return (
    <div className="pf-card wk-form">
      <h2>{d.id ? `تعديل الأسبوع ${draft.number}` : "أسبوع جديد"}</h2>
      <div className="wk-row">
        <label className="st-field" style={{ width: 110 }}>
          رقم الأسبوع
          <input className="pf-input" type="number" min={1} value={d.number} onChange={(e) => set("number", Number(e.target.value))} />
        </label>
        <label className="st-field" style={{ flex: 1, minWidth: 200 }}>
          العنوان
          <input className="pf-input" value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="التكرار" />
        </label>
      </div>
      <label className="st-field">
        فكرة الأسبوع (سطر أو سطرين)
        <textarea className="pf-textarea" rows={2} value={d.summary} onChange={(e) => set("summary", e.target.value)} />
      </label>
      <label className="st-field">
        المهمة المطلوبة من الطالب
        <textarea className="pf-textarea" rows={3} value={d.task} onChange={(e) => set("task", e.target.value)} />
      </label>
      <label className="st-field">
        رابط فيديو الشرح (اختياري)
        <input className="pf-input" dir="ltr" value={d.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/..." />
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 14 }}>
        <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} style={{ width: 18, height: 18 }} />
        منشور (يظهر للطلاب الآن)
      </label>
      {err && (
        <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
          {err}
        </p>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="pf-btn primary" disabled={busy} onClick={save}>
          {busy ? "جارٍ الحفظ…" : "حفظ"}
        </button>
        <button type="button" className="pf-btn ghost" onClick={onCancel}>
          إلغاء
        </button>
      </div>
    </div>
  );
}
