import type { Metadata } from "next";
import { Suspense } from "react";
import { DEMO } from "@/lib/platform/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default function LoginPage() {
  return (
    <div className="login" dir="rtl">
      <section className="login-art" aria-hidden="true">
        <span className="pattern login-pattern" />
        <span className="login-glow" />
        <div className="login-art-inner">
          <img src="/brand/logo-on-purple.svg" alt="" style={{ width: 150, height: "auto" }} />
          <p>
            كل أسبوع تتعلّم شيئًا جديدًا،
            <br />
            وكل لعبة تبنيها تُضيء الطريق لمن بعدك.
          </p>
        </div>
      </section>
      <section className="login-form-side">
        <Suspense>
          <LoginForm demo={DEMO} />
        </Suspense>
      </section>
    </div>
  );
}
