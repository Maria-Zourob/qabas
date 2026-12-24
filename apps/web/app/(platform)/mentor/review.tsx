"use client";
// مراجعة التسليمات (reviewSubmissionAction في actions.ts)
import { useState } from "react";
import { reviewSubmissionAction } from "@/app/(platform)/actions";
import { Avatar, Badge, fmtDate } from "@/components/platform/shell";
import type { SubmissionForReview } from "@/lib/platform/data";

export function ReviewBoard({ initial }: { initial: SubmissionForReview[] }) {
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<"submitted" | "all">("submitted");
  const [openId, setOpenId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const shown = rows
    .filter((s) => tab === "all" || s.status === "submitted")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function decide(id: string, status: "reviewed" | "needs_changes") {
    setBusy(true);
    setErr("");
    const r = await reviewSubmissionAction(id, status, feedback);
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    setRows((rs) => rs.map((s) => (s.id === id ? { ...s, status, mentor_feedback: feedback, reviewed_at: new Date().toISOString() } : s)));
    setOpenId(null);
    setFeedback("");
  }

  return (
    <section className="pf-card" id="review">
      <h2>
        التسليمات
        <div className="pf-chips">
          <button type="button" aria-pressed={tab === "submitted"} onClick={() => setTab("submitted")}>
            بانتظار المراجعة <span>{rows.filter((s) => s.status === "submitted").length}</span>
          </button>
          <button type="button" aria-pressed={tab === "all"} onClick={() => setTab("all")}>
            الكل <span>{rows.length}</span>
          </button>
        </div>
      </h2>
      <ul className="pf-list">
        {shown.map((s) => {
          const open = openId === s.id;
          return (
            <li key={s.id} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <Avatar name={s.student.full_name} src={s.student.avatar_url} size={36} />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <b>{s.title}</b>
                  <div className="pf-muted">
                    {s.student.full_name} · الأسبوع {s.week.number} · {fmtDate(s.created_at)}
                  </div>
                </div>
                <Badge status={s.status} />
                <button
                  className={`pf-btn sm${s.status === "submitted" ? " primary" : ""}`}
                  type="button"
                  aria-expanded={open}
                  onClick={() => {
                    setOpenId(open ? null : s.id);
                    setFeedback(s.mentor_feedback ?? "");
                  }}
                >
                  {open ? "إغلاق" : s.status === "submitted" ? "راجِع" : "عرض"}
                </button>
              </div>
              {open && (
                <div className="pf-review">
                  {s.description && <p style={{ margin: 0, lineHeight: 1.8 }}>{s.description}</p>}
                  {s.cover_url && (
                    <img src={s.cover_url} alt={`صورة من لعبة ${s.title}`} style={{ width: "100%", maxWidth: 420, borderRadius: 12, display: "block" }} />
                  )}
                  {s.game_url && (
                    <a href={s.game_url} target="_blank" rel="noreferrer" className="pf-btn sm" style={{ alignSelf: "flex-start" }}>
                      افتح اللعبة ↗
                    </a>
                  )}
                  <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 700, fontSize: 14 }}>
                    ملاحظتك للطالب (تظهر في ملف إنجازه)
                    <textarea
                      className="pf-textarea"
                      rows={3}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="ابدأ بما أعجبك، ثم اقترح خطوة واحدة للتحسين."
                    />
                  </label>
                  {err && (
                    <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
                      {err}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button className="pf-btn primary" type="button" disabled={!feedback.trim() || busy} onClick={() => decide(s.id, "reviewed")}>
                      تمت المراجعة ✓
                    </button>
                    <button className="pf-btn" type="button" disabled={!feedback.trim() || busy} onClick={() => decide(s.id, "needs_changes")}>
                      يحتاج تعديل
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!shown.length && <div className="pf-empty">لا توجد تسليمات بانتظارك الآن 🎉</div>}
    </section>
  );
}
