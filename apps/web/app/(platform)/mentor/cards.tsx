"use client";

// بطاقات الأسبوع للأهالي: صورة لكل طالب + زر مشاركة.
// على الجوال: «مشاركة» تفتح قائمة المشاركة (واتساب) والصورة مرفقة مع الرسالة.
// على الكمبيوتر: نفتح محادثة ولي الأمر على واتساب بالنص، والصورة تنزل لتُرفق يدويًا.
import { useState } from "react";
import { waHref } from "@/lib/forms/email";

export type CardRow = { id: string; name: string; message: string; phone: string | null; week: number | null };

export function WeekCards({ rows }: { rows: CardRow[] }) {
  const [view, setView] = useState<string | null>(null);
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const src = (id: string) => `/mentor/card/${id}`;

  async function share(r: CardRow) {
    setBusy(r.id);
    try {
      const blob = await (await fetch(src(r.id))).blob();
      const file = new File([blob], `qabas-${r.week ?? ""}-${r.id}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: r.message });
        setSent((s) => ({ ...s, [r.id]: true }));
        return;
      }
      // بدون مشاركة ملفات: ننزّل الصورة ونفتح واتساب بالنص
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      if (r.phone) window.open(waHref(r.phone, r.message), "_blank", "noopener");
      setSent((s) => ({ ...s, [r.id]: true }));
    } catch {
      /* المستخدم أغلق قائمة المشاركة */
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="pf-card" id="cards" aria-labelledby="wc-h" style={{ marginTop: 22 }}>
      <h2 id="wc-h">بطاقات الأسبوع للأهالي</h2>
      <p className="pf-muted" style={{ marginTop: -6 }}>
        بطاقة لكل طالب فيها حضوره ولعبته وشعلاته. اضغط «أرسل» وتنفتح لك قائمة المشاركة — اختر واتساب وولي الأمر.
      </p>
      <div className="wc-grid">
        {rows.map((r) => (
          <div key={r.id} className="wc-item">
            <button className="wc-thumb" onClick={() => setView(r.id)} aria-label={`تكبير بطاقة ${r.name}`}>
              <img src={src(r.id)} alt={`بطاقة الأسبوع: ${r.name}`} loading="lazy" width={540} height={540} />
            </button>
            <b>{r.name}</b>
            <div className="wc-acts">
              <button className="pf-btn primary" onClick={() => share(r)} disabled={busy === r.id}>
                {busy === r.id ? "…" : "أرسل"}
              </button>
              {r.phone && (
                <a className="pf-btn" href={waHref(r.phone, r.message)} target="_blank" rel="noreferrer" title="فتح محادثة ولي الأمر">
                  واتساب
                </a>
              )}
              <a className="pf-btn ghost" href={`${src(r.id)}?download=1`} aria-label="تنزيل الصورة">⤓</a>
            </div>
            {sent[r.id] && <span className="wc-sent">✓ أُرسلت</span>}
          </div>
        ))}
      </div>
      {view && (
        <div className="wc-view" role="dialog" aria-label="البطاقة" onClick={() => setView(null)}>
          <img src={src(view)} alt="" />
        </div>
      )}
    </section>
  );
}
