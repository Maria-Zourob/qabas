"use client";
// نشر ملف إنجاز الطالب للعامة — فقط بعد موافقة ولي الأمر
import { useState } from "react";
import { setPortfolioPublicAction } from "@/app/(platform)/actions";

export function PublicToggle({ studentId, name, initial }: { studentId: string; name: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [err, setErr] = useState("");
  async function toggle() {
    const next = !on;
    if (next && !window.confirm(`هل وافق ولي أمر ${name} على نشر ملف إنجازه للعامة؟`)) return;
    setOn(next);
    const r = await setPortfolioPublicAction(studentId, next);
    if (!r.ok) {
      setOn(!next);
      setErr(r.error);
    } else setErr("");
  }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <button type="button" role="switch" aria-checked={on} aria-label={`نشر ملف ${name}`} className="wk-switch" onClick={toggle}>
        <span />
      </button>
      <span className="pf-muted">{on ? "عام" : "خاص"}</span>
      {err && (
        <span role="alert" style={{ color: "#B42318", fontSize: 12 }}>
          {err}
        </span>
      )}
    </span>
  );
}
