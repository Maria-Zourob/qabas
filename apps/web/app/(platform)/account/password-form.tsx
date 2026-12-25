"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { changePasswordAction } from "@/app/(platform)/actions";

export function PasswordForm({ next }: { next?: string }) {
  const router = useRouter();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false); // زر واحد يُظهر الخانتين معًا، مثل صفحة الدخول

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (a.length < 8) return setMsg({ ok: false, text: "كلمة السر لازم تكون 8 أحرف على الأقل." });
    if (a !== b) return setMsg({ ok: false, text: "الكلمتان غير متطابقتين." });
    setBusy(true);
    const r = await changePasswordAction(a);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setA("");
    setB("");
    setMsg({ ok: true, text: "تم تغيير كلمة السر ✓" });
    if (next) router.push(next);
    else router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
      <label className="st-field">
        كلمة السر الجديدة
        <span style={{ position: "relative", display: "block" }}>
          <input className="pf-input" type={show ? "text" : "password"} dir="ltr" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} style={{ paddingLeft: 64 }} />
          <button type="button" className="login-show" onClick={() => setShow((x) => !x)} aria-pressed={show}>
            {show ? "إخفاء" : "إظهار"}
          </button>
        </span>
      </label>
      <label className="st-field">
        أعد كتابتها
        <span style={{ position: "relative", display: "block" }}>
          <input className="pf-input" type={show ? "text" : "password"} dir="ltr" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} style={{ paddingLeft: 64 }} />
          <button type="button" className="login-show" onClick={() => setShow((x) => !x)} aria-pressed={show}>
            {show ? "إخفاء" : "إظهار"}
          </button>
        </span>
      </label>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`pf-note${msg.ok ? " ok" : ""}`} style={{ margin: 0 }}>
          {msg.text}
        </p>
      )}
      <button className="pf-btn primary" type="submit" disabled={busy} style={{ justifySelf: "start" }}>
        {busy ? "جارٍ الحفظ…" : "حفظ"}
      </button>
    </form>
  );
}
