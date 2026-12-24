"use client";
import { useState } from "react";
import { issueCertificateAction, setCertificateRevokedAction } from "@/app/(platform)/actions";
import { Avatar, fmtDate } from "@/components/platform/shell";
import type { CertificateRow } from "@/lib/platform/data";

export function CertificatesTable({ initial, totalWeeks, min }: { initial: CertificateRow[]; totalWeeks: number; min: number }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const eligible = rows.filter((r) => r.reviewed >= min && (!r.certificate || r.certificate.revoked));

  const set = (id: string, p: Partial<CertificateRow>) => setRows((rs) => rs.map((r) => (r.student.id === id ? { ...r, ...p } : r)));

  async function issue(r: CertificateRow) {
    setBusy(r.student.id);
    const res = await issueCertificateAction(r.student.id, r.reviewed);
    setBusy(null);
    if (!res.ok) return setErr(res.error);
    setErr("");
    set(r.student.id, {
      certificate: {
        id: r.certificate?.id ?? `new-${res.code}`,
        code: res.code,
        student_id: r.student.id,
        program: r.certificate?.program ?? "",
        weeks_done: r.reviewed,
        issued_by: null,
        issued_at: new Date().toISOString(),
        revoked: false,
      },
    });
  }

  async function revoke(r: CertificateRow, revoked: boolean) {
    if (!r.certificate) return;
    if (revoked && !window.confirm(`إلغاء شهادة ${r.student.full_name}؟ صفحة التحقق ستقول إنها ملغاة.`)) return;
    const res = await setCertificateRevokedAction(r.certificate.id, revoked);
    if (!res.ok) return setErr(res.error);
    set(r.student.id, { certificate: { ...r.certificate, revoked } });
  }

  async function issueAll() {
    if (!window.confirm(`إصدار ${eligible.length} شهادات للطلاب المستحقين؟`)) return;
    for (const r of eligible) await issue(r);
  }

  return (
    <section className="pf-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span className="pf-muted">
          {rows.filter((r) => r.certificate && !r.certificate.revoked).length} شهادات صادرة · {eligible.length} مستحقون بانتظار الإصدار
        </span>
        {eligible.length > 0 && (
          <button type="button" className="pf-btn flame" onClick={issueAll} disabled={!!busy}>
            إصدار لكل المستحقين ({eligible.length})
          </button>
        )}
      </div>
      {err && (
        <p role="alert" className="pf-note" style={{ margin: 0, borderColor: "#B42318" }}>
          {err}
        </p>
      )}
      <div className="pf-table-wrap">
        <table className="pf-table">
          <thead>
            <tr>
              <th>الطالب</th>
              <th>المجموعة</th>
              <th>الأسابيع المنجزة</th>
              <th>الشهادة</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const ok = r.reviewed >= min;
              const c = r.certificate;
              return (
                <tr key={r.student.id}>
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={r.student.full_name} src={r.student.avatar_url} size={32} />
                      <b>{r.student.full_name}</b>
                    </span>
                  </td>
                  <td className="pf-muted">{r.group ?? "—"}</td>
                  <td style={{ minWidth: 170 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ flex: 1, height: 6, borderRadius: 6, background: "#F1EADF", overflow: "hidden" }}>
                        <span style={{ display: "block", height: "100%", width: `${Math.min(100, (r.reviewed / Math.max(totalWeeks, 1)) * 100)}%`, background: ok ? "#1E7F75" : "#F9B562" }} />
                      </span>
                      <span className="pf-muted">
                        {r.reviewed}/{totalWeeks}
                      </span>
                    </span>
                  </td>
                  <td>
                    {c && !c.revoked ? (
                      <span className="pf-badge b-accepted">صادرة · {fmtDate(c.issued_at)}</span>
                    ) : c?.revoked ? (
                      <span className="pf-badge b-rejected">ملغاة</span>
                    ) : ok ? (
                      <span className="pf-badge b-new">مستحق</span>
                    ) : (
                      <span className="pf-muted">لم يكمل بعد</span>
                    )}
                  </td>
                  <td>
                    <span style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                      {c && (
                        <a className="pf-btn sm" href={`/certificate/${c.code}`} target="_blank" rel="noreferrer">
                          عرض
                        </a>
                      )}
                      {c && !c.revoked && (
                        <button type="button" className="pf-btn sm ghost" onClick={() => revoke(r, true)}>
                          إلغاء
                        </button>
                      )}
                      {(!c || c.revoked) && (
                        <button
                          type="button"
                          className={`pf-btn sm${ok ? " primary" : ""}`}
                          disabled={busy === r.student.id}
                          onClick={() =>
                            ok || window.confirm(`${r.student.full_name} أنجز ${r.reviewed} أسابيع فقط (المطلوب ${min}). إصدار الشهادة رغم ذلك؟`)
                              ? issue(r)
                              : undefined
                          }
                        >
                          {c?.revoked ? "إعادة إصدار" : "إصدار"}
                        </button>
                      )}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
