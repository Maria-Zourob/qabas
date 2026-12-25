import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, mustChangePassword } from "@/lib/platform/data";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "حسابي" };

export default async function AccountPage() {
  const me = (await getCurrentUser("student"))!; // في الوضع الحقيقي: المستخدم الداخل أيًّا كان دوره
  const mustChange = await mustChangePassword();
  return (
    <PlatformShell role={me.role} active="account" user={{ name: me.full_name, avatar: me.avatar_url, username: me.username }}>
      <PageHead title="حسابي" text={mustChange ? "اختر كلمة سر جديدة تحفظها أنت فقط." : "معلومات الدخول وكلمة السر."} />
      {mustChange && (
        <p className="pf-note" role="alert" style={{ maxWidth: 560, margin: 0 }}>
          👋 أهلًا فيك! كلمة السر اللي وصلتك مؤقتة. اختر كلمة سر جديدة (8 أحرف أو أكثر) حتى تفتح صفحتك.
        </p>
      )}
      <section className="pf-card" style={{ maxWidth: 560 }}>
        <h2>معلومات الدخول</h2>
        <div style={{ display: "grid", gap: 10, fontSize: 15 }}>
          <div>
            الاسم: <b>{me.full_name}</b>
          </div>
          {me.username && (
            <div>
              اسم المستخدم: <b dir="ltr">{me.username}</b>
            </div>
          )}
        </div>
      </section>
      <section className="pf-card" style={{ maxWidth: 560 }}>
        <h2>تغيير كلمة السر</h2>
        <PasswordForm next={mustChange ? (me.role === "student" ? "/student" : me.role === "mentor" ? "/mentor" : "/admin") : undefined} />
      </section>
    </PlatformShell>
  );
}
