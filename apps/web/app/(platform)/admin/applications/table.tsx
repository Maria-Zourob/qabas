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
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [bulkGroup, setBulkGroup] = useState(groups[0]?.id ?? "");
  const [bulk, setBulk] = useState<{ done: number; total: number } | null>(null);
  const [bulkResults, setBulkResults] = useState<BulkRow[] | null>(null);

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
    // القيم بين علامتي تنصيص عند الحاجة: اسم أو ملاحظة فيها فاصلة ما تخرب الأعمدة
    const esc = (v: unknown) => {
      const t = String(v ?? "");
      return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const lines = shown.map((r) =>
      [r.student_name, r.grade, r.area, r.guardian_name, r.guardian_phone, r.has_phone_at_home ? "نعم" : "لا", STATUS_LABEL[r.status], r.created_at.slice(0, 10), r.notes ?? ""].map(esc).join(","),
    );
    const blob = new Blob(["\uFEFF" + [[...head, "ملاحظات"].join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "qabas-applications.csv";
    a.click();
  }
  const pickable = (r: Application) => r.status !== "accepted" && r.status !== "rejected";
  const shownPickable = shown.filter(pickable);
  const allPicked = shownPickable.length > 0 && shownPickable.every((r) => picked.has(r.id));
  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  /** قبول عدة طلاب مرة وحدة: حساب لكل واحد، بالترتيب، واسم مستخدم مقترح (يعيد المحاولة إذا الاسم مأخوذ) */
  async function acceptPicked() {
    const list = rows.filter((r) => picked.has(r.id) && pickable(r));
    if (!list.length) return;
    if (!window.confirm(`إنشاء ${list.length} حسابات${bulkGroup ? ` في ${groups.find((g) => g.id === bulkGroup)?.name}` : ""}؟`)) return;
    const results: BulkRow[] = [];
    setBulk({ done: 0, total: list.length });
    for (const app of list) {
      let r = await approveApplicationAction({ applicationId: app.id, username: suggestUsername(app.student_name), groupId: bulkGroup || undefined });
      if (!r.ok && r.error.includes("مستخدم")) {
        r = await approveApplicationAction({ applicationId: app.id, username: suggestUsername(app.student_name), groupId: bulkGroup || undefined });
      }
      results.push(r.ok ? { app, username: r.username, password: r.password } : { app, error: r.error });
      if (r.ok) update(app.id, { status: "accepted" });
      setBulk({ done: results.length, total: list.length });
    }
    setBulk(null);
    setPicked(new Set());
    setBulkResults(results);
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
        {picked.size > 0 && (
          <div className="ap-bulk" role="region" aria-label="قبول جماعي">
            <b>{picked.size} محدد</b>
            <select className="pf-select" value={bulkGroup} onChange={(e) => setBulkGroup(e.target.value)} aria-label="مجموعة الطلاب المقبولين">
              <option value="">بدون مجموعة الآن</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            <button className="pf-btn primary" type="button" onClick={acceptPicked} disabled={!!bulk}>
              {bulk ? `جارٍ الإنشاء ${bulk.done}/${bulk.total}…` : `قبول المحددين (${picked.size})`}
            </button>
            <button className="pf-btn ghost" type="button" onClick={() => setPicked(new Set())} disabled={!!bulk}>
              إلغاء التحديد
            </button>
          </div>
        )}
        <div className="pf-table-wrap">
          <table className="pf-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    aria-label="تحديد كل الطلبات الظاهرة"
                    checked={allPicked}
                    disabled={!shownPickable.length}
                    onChange={() => setPicked(allPicked ? new Set() : new Set(shownPickable.map((r) => r.id)))}
                  />
                </th>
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
                    {pickable(r) && <input type="checkbox" aria-label={`تحديد ${r.student_name}`} checked={picked.has(r.id)} onChange={() => toggle(r.id)} />}
                  </td>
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
      {bulkResults && <BulkModal rows={bulkResults} onClose={() => setBulkResults(null)} />}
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

type BulkRow = { app: Application; username?: string; password?: string; error?: string };

const welcome = (app: Application, username: string, password: string) =>
  `مرحبًا ${app.guardian_name}، تم قبول ${app.student_name} في البرنامج الأول من قبس 🎉\nرابط المنصة: ${typeof window !== "undefined" ? window.location.origin : ""}/login\nاسم المستخدم: ${username}\nكلمة السر: ${password}\nبعد أول دخول رح يُطلب منه اختيار كلمة سر جديدة.`;

/** نتيجة القبول الجماعي: كلمات السر تظهر مرة واحدة — زر واتساب لكل ولي أمر */
function BulkModal({ rows, onClose }: { rows: BulkRow[]; onClose: () => void }) {
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const ok = rows.filter((r) => r.password);
  const failed = rows.filter((r) => r.error);
  const all = ok.map((r) => `${r.app.student_name} — ${r.username} / ${r.password}`).join("\n");
  return (
    <div className="pf-modal-bg">
      <div className="pf-modal ap-bulk-modal" role="dialog" aria-modal="true" aria-labelledby="bulk-title">
        <h3 id="bulk-title">انعمل {ok.length} {ok.length === 1 ? "حساب" : ok.length === 2 ? "حسابين" : "حسابات"} 🎉</h3>
        <p className="pf-muted" style={{ margin: 0 }}>كلمات السر تظهر الآن فقط. ابعتي لكل ولي أمر رسالته قبل ما تسكّري.</p>
        <ul className="ap-bulk-list">
          {ok.map((r) => (
            <li key={r.app.id} className={sent.has(r.app.id) ? "sent" : ""}>
              <span>
                <b>{r.app.student_name}</b>
                <small dir="ltr">
                  {r.username} · {r.password}
                </small>
              </span>
              <a
                className="pf-btn sm flame"
                href={waLink(r.app.guardian_phone, welcome(r.app, r.username!, r.password!))}
                target="_blank"
                rel="noreferrer"
                onClick={() => setSent((s) => new Set(s).add(r.app.id))}
              >
                {sent.has(r.app.id) ? "✓ أُرسلت" : "واتساب"}
              </a>
            </li>
          ))}
          {failed.map((r) => (
            <li key={r.app.id} className="fail">
              <span>
                <b>{r.app.student_name}</b>
                <small>{r.error}</small>
              </span>
            </li>
          ))}
        </ul>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button
            className="pf-btn"
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(all);
                setCopied(true);
              } catch {}
            }}
          >
            {copied ? "✓ نُسخت" : "نسخ القائمة"}
          </button>
          <button
            className="pf-btn ghost"
            type="button"
            onClick={() => {
              if (sent.size < ok.length && !window.confirm("في أولياء أمور ما انبعتلهم. كلمات السر ما بترجع تظهر — متأكدة؟")) return;
              onClose();
            }}
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
