"use client";
// صفحة الدخول: loginAction في actions.ts.
// الوضع التجريبي: أي كلمة سر تُقبل والتوجيه حسب اسم المستخدم. الوضع الحقيقي: Supabase Auth.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { loginAction } from "@/app/(platform)/actions";

export function LoginForm({ demo }: { demo: boolean }) {
  const next = useSearchParams().get("next") ?? undefined;
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,30}$/.test(u) && !u.includes("@")) return setError("اكتب اسم المستخدم بالحروف الإنجليزية كما وصلك.");
    if (password.length < 6) return setError("كلمة السر قصيرة.");
    setError("");
    setPending(true);
    loginAction(u, password, next).then((r) => {
      if (r.ok) {
        router.replace(r.to);
        router.refresh();
      } else {
        setPending(false);
        setError(r.error);
      }
    });
  }

  return (
    <div className="login-card">
      <img src="/brand/logo-mark.svg" alt="قبس" style={{ width: 64, height: "auto" }} />
      <div>
        <h1>أهلًا بك في منصة قبس</h1>
        <p>ادخل باسم المستخدم وكلمة السر اللذين وصلاك من فريق قبس.</p>
      </div>
      <form onSubmit={onSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <label className="login-field">
          <span>اسم المستخدم</span>
          <input
            className="pf-input"
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="sara"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="login-field">
          <span>كلمة السر</span>
          <span style={{ position: "relative", display: "block" }}>
            <input
              className="pf-input"
              dir="ltr"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ paddingLeft: 64 }}
            />
            <button type="button" className="login-show" onClick={() => setShow((s) => !s)}>
              {show ? "إخفاء" : "إظهار"}
            </button>
          </span>
        </label>
        {error && (
          <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
            {error}
          </p>
        )}
        <button className="pf-btn flame" type="submit" disabled={pending} style={{ padding: "14px 18px", fontSize: 16 }}>
          {pending ? "جارٍ الدخول…" : "دخول"}
        </button>
        <p className="pf-muted" style={{ margin: 0 }}>
          نسيت كلمة السر؟ تواصل مع مرشدك أو مع فريق قبس على واتساب.
        </p>
      </form>
      {demo && (
      <div className="login-demo">
        <span>معاينة سريعة (وضع تجريبي):</span>
        <div className="pf-chips">
          <Link href="/admin" className="pf-btn sm">الإدارة</Link>
          <Link href="/mentor" className="pf-btn sm">مرشد</Link>
          <Link href="/student" className="pf-btn sm">طالب</Link>
          <Link href="/portfolio/sara" className="pf-btn sm">ملف إنجاز</Link>
        </div>
      </div>
      )}
    </div>
  );
}
