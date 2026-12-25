"use client";

import { useState } from "react";
import { sendDigestAction } from "@/app/(platform)/actions";

export function DigestShare({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [state, setState] = useState<{ ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* المتصفح منع النسخ */
    }
  }
  async function send() {
    setBusy(true);
    const r = await sendDigestAction();
    setBusy(false);
    setState(r.ok ? { ok: true, msg: r.sent ? "✓ أُرسل لإيميل الفريق" : "الوضع التجريبي: ما انبعت إيميل فعلي" } : { ok: false, msg: r.error });
  }

  return (
    <section className="pf-card" style={{ marginTop: 22 }} aria-labelledby="dg-share">
      <h2 id="dg-share">انشره للفريق</h2>
      <pre className="dg-text">{text}</pre>
      <div className="dg-acts">
        <button className="pf-btn primary" onClick={copy}>{copied ? "✓ نُسخ" : "نسخ النص"}</button>
        <a className="pf-btn" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">إرسال على واتساب</a>
        <button className="pf-btn" onClick={send} disabled={busy}>{busy ? "…" : "أرسله للإيميل الآن"}</button>
      </div>
      {state && <p role="status" className={state.ok ? "dg-ok" : "dg-err"}>{state.msg}</p>}
    </section>
  );
}
