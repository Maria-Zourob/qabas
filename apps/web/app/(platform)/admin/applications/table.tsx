"use client";
// جدول الطلبات: فلترة، تغيير الحالة، وقبول الطالب (إنشاء حساب + رسالة واتساب جاهزة)
// التغييرات تمرّ عبر Server Actions (actions.ts)؛ في الوضع التجريبي لا تُحفظ.
import { AREAS, type Application, type Group } from "@qabas/shared";
import { useMemo, useState } from "react";
import { approveApplicationAction, setApplicationStatusAction } from "@/app/(platform)/actions";
import { Badge, fmtDate, STATUS_LABEL, waLink } from "@/components/platform/shell";

const FILTERS = ["all", "new", "contacted", "waitlisted", "accepted", "rejected"] as const;

function suggestUsername(name: string) {
  const map: Record<string, string> = { ا: "a", أ: "a", إ: "e", آ: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "th", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "a", و: "w", ي: "y", ى: "a", ئ: "e", ء: "", ؤ: "o" };
  const first = name.trim().split(/\s+/)[0] ?? "";
  const latin = [...first].map((c) => map[c] ?? (/[a-z0-9]/i.test(c) ? c.toLowerCase() : "")).join("");
  return (latin || "student") + Math.floor(10 + Math.random() * 89);
}

export function ApplicationsTable({ initial, groups }: { initial: Application[]; groups: Group[] }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const [approving, setApproving] = useState<Application | null>(null);
  const [created, setCreated] = useState<{ app: Application; username: string; password: string } | null>(null);

  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          (filter === "all" || r.status === filter) &&
          (!area || r.area === area) &&
          (!q || r.student_name.includes(q) || r.guardian_name.includes(q) || r.guardian_phone.includes(q)),
      ),
    [rows, filter, area, q],
  );
  const count = (f: string) => (f === "all" ? rows.length : rows.filter((r) => r.status === f).length);
  const [error, setError] = useState("");
  const update = (id: string, patch: Partial<Application>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  async function changeStatus(r: Application, status: Exclude<Application["status"], "accepted">) {
    const prev = r.status;
    update(r.id, { status });
    const res = await setApplicationStatusAction(r.id, status);
    if (!res.ok) {
      update(r.id, { status: prev });
      setError(res.error);
    } else setError("");
  }

  function exportCsv() {
    const head = ["الطالب", "الصف", "المنطقة", "ولي الأمر", "الجوال", "جوال في البيت", "الحالة", "التاريخ"];
    const lines = shown.map((r) =>
      [r.student_name, r.grade, r.area, r.guardian_name, r.guardian_phone, r.has_phone_at_home ? "نعم" : "لا", STATUS_LABEL[r.status], r.created_at.slice(0, 10)].join(","),
    );
    const blob = new Blob(["\uFEFF" + [head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "qabas-applications.csv";
    a.click();
  }

  return (
    <>
      <section className="pf-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
          <div className="pf-chips" role="group" aria-label="فلترة حسب الحالة">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === "all" ? "الكل" : STATUS_LABEL[f]}
                <span>{count(f)}</span>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input className="pf-input" style={{ width: 200 }} placeholder="بحث بالاسم أو الرقم" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="pf-select" value={area} onChange={(e) => setArea(e.target.value)} aria-label="المنطقة">
              <option value="">كل المناطق</option>
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <button className="pf-btn" type="button" onClick={exportCsv}>
              تصدير Excel
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="pf-note" style={{ margin: 0, borderColor: "#B42318" }}>
            {error}
          </p>
        )}
        <div className="pf-table-wrap">
          <table className="pf-table">
            <thead>
              <tr>
                <th>الطالب</th>
                <th>الصف</th>
                <th>المنطقة</th>
                <th>ولي الأمر</th>
                <th>جوال في البيت</th>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.student_name}</b>
                    {r.notes && <div className="pf-muted" style={{ maxWidth: 220 }}>{r.notes}</div>}
                  </td>
                  <td>{r.grade}</td>
                  <td>{r.area}</td>
                  <td>
                    <div>{r.guardian_name}</div>
                    <a href={waLink(r.guardian_phone)} target="_blank" rel="noreferrer" dir="ltr" style={{ color: "#1E7F75", fontSize: 13 }}>
                      {r.guardian_phone} ↗
                    </a>
                  </td>
                  <td>{r.has_phone_at_home ? "نعم" : <span style={{ color: "#B42318" }}>لا</span>}</td>
                  <td className="pf-muted">{fmtDate(r.created_at)}</td>
                  <td>
                    {r.status === "accepted" ? (
                      <Badge status="accepted" />
                    ) : (
                      <select
                        className="pf-select"
                        value={r.status}
                        aria-label={`حالة طلب ${r.student_name}`}
                        onChange={(e) => changeStatus(r, e.target.value as Exclude<Application["status"], "accepted">)}
                      >
                        {(["new", "contacted", "waitlisted", "rejected"] as const).map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td>
                    {r.status !== "accepted" && r.status !== "rejected" && (
                      <button className="pf-btn sm primary" type="button" onClick={() => setApproving(r)}>
                        قبول
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && <div className="pf-empty">لا توجد طلبات بهذا الفلتر.</div>}
        </div>
      </section>

      {approving && (
        <ApproveModal
          app={approving}
          groups={groups}
          onClose={() => setApproving(null)}
          onDone={(username, password) => {
            update(approving.id, { status: "accepted" });
            setError("");
            setCreated({ app: approving, username, password });
            setApproving(null);
          }}
        />
      )}
      {created && <CreatedModal {...created} onClose={() => setCreated(null)} />}
    </>
  );
}

function ApproveModal({
  app,
  groups,
  onClose,
  onDone,
}: {
  app: Application;
  groups: Group[];
  onClose: () => void;
  onDone: (username: string, password: string) => void;
}) {
  const [username, setUsername] = useState(() => suggestUsername(app.student_name));
  const [group, setGroup] = useState(groups[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const valid = /^[a-z0-9_.]{3,30}$/.test(username);
  async function create() {
    setBusy(true);
    setErr("");
    const r = await approveApplicationAction({ applicationId: app.id, username, groupId: group || undefined });
    setBusy(false);
    if (r.ok) onDone(r.username, r.password);
    else setErr(r.error);
  }
  return (
    <div className="pf-modal-bg" onClick={onClose}>
      <div className="pf-modal" role="dialog" aria-modal="true" aria-labelledby="approve-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="approve-title">قبول {app.student_name}</h3>
        <p className="pf-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.8 }}>
          سيُنشأ حساب للطالب باسم مستخدم وكلمة سر مؤقتة، ترسلونها لولي الأمر على واتساب.
        </p>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 700, fontSize: 14 }}>
          اسم المستخدم
          <input className="pf-input" dir="ltr" style={{ textAlign: "right" }} value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} />
          {!valid && <span style={{ color: "#B42318", fontWeight: 400 }}>حروف إنجليزية صغيرة وأرقام فقط (3–30)</span>}
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 700, fontSize: 14 }}>
          المجموعة
          <select className="pf-input" value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">بدون مجموعة الآن</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        {err && (
          <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
            {err}
          </p>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="pf-btn ghost" type="button" onClick={onClose}>
            إلغاء
          </button>
          <button className="pf-btn primary" type="button" disabled={!valid || busy} onClick={create}>
            {busy ? "جارٍ الإنشاء…" : "إنشاء الحساب"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CreatedModal({ app, username, password, onClose }: { app: Application; username: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const msg = `مرحبًا ${app.guardian_name}، تم قبول ${app.student_name} في البرنامج الأول من قبس 🎉\nرابط المنصة: ${typeof window !== "undefined" ? window.location.origin : ""}/login\nاسم المستخدم: ${username}\nكلمة السر: ${password}\nننصح بتغيير كلمة السر بعد أول دخول.`;
  return (
    <div className="pf-modal-bg" onClick={onClose}>
      <div className="pf-modal" role="dialog" aria-modal="true" aria-labelledby="created-title" onClick={(e) => e.stopPropagation()}>
        <img src="/brand/flame.svg" alt="" aria-hidden="true" style={{ width: 30, height: "auto" }} />
        <h3 id="created-title">تم إنشاء حساب {app.student_name}</h3>
        <div style={{ background: "#FAF5ED", borderRadius: 14, padding: 16, display: "grid", gap: 8, fontSize: 15 }}>
          <div>
            اسم المستخدم: <b dir="ltr">{username}</b>
          </div>
          <div>
            كلمة السر: <b dir="ltr">{password}</b>
          </div>
        </div>
        <p className="pf-muted" style={{ margin: 0 }}>
          كلمة السر تظهر الآن فقط ولا تُحفظ في أي مكان. أرسلوها لولي الأمر مباشرة.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button
            className="pf-btn"
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(msg);
              setCopied(true);
            }}
          >
            {copied ? "نُسخت ✓" : "نسخ الرسالة"}
          </button>
          <a className="pf-btn flame" href={waLink(app.guardian_phone, msg)} target="_blank" rel="noreferrer">
            إرسال على واتساب
          </a>
          <button className="pf-btn ghost" type="button" onClick={onClose}>
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
