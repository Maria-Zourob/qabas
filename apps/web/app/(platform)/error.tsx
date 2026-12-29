"use client";

// خطأ غير متوقع في صفحة من صفحات المنصة: رسالة واضحة وزر «جرّب مرة ثانية» بدل صفحة بيضا
import Link from "next/link";
import { useEffect } from "react";

export default function PlatformError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[platform]", error);
  }, [error]);
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  return (
    <div className="pf-error" dir="rtl" role="alert">
      <img src="/brand/flame.svg" alt="" aria-hidden="true" />
      <h1>{offline ? "ما في اتصال بالإنترنت" : "صار خطأ بسيط"}</h1>
      <p>{offline ? "أول ما يرجع النت، اضغط «جرّب مرة ثانية»." : "ما بيضيع إشي من شغلك. جرّب مرة ثانية، وإذا تكرر تواصل مع فريق قبس."}</p>
      <div>
        <button className="pf-btn primary" type="button" onClick={reset}>
          جرّب مرة ثانية
        </button>
        <Link className="pf-btn ghost" href="/login">
          صفحة الدخول
        </Link>
      </div>
      {error.digest && <small>رمز الخطأ: {error.digest}</small>}
    </div>
  );
}
