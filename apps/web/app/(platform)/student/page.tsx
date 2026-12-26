import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, getMyCertificate, getMyLikes, listSubmissionsFor, listWeeks, mustChangePassword } from "@/lib/platform/data";
import { StudentHome } from "./home";

export const metadata: Metadata = { title: "صفحتي" };

export default async function StudentPage() {
  const me = (await getCurrentUser("student"))!; // الـ middleware يضمن وجود الجلسة في الوضع الحقيقي
  const [weeks, subs, mustChange, cert, likes] = await Promise.all([
    listWeeks(),
    listSubmissionsFor(me.id),
    mustChangePassword(),
    getMyCertificate(me.id),
    getMyLikes(me.id),
  ]);
  // كلمة السر المؤقتة (اللي وصلت على ورقة أو واتساب) لازم تتغيّر قبل أي شيء
  if (mustChange) redirect("/account");
  return (
    <PlatformShell role="student" active="home" user={{ name: me.full_name, avatar: me.avatar_url, username: me.username }}>
      <StudentHome me={me} weeks={weeks.filter((w) => w.published)} subs={subs} mustChange={mustChange} certificateCode={cert?.code ?? null} likes={likes} />
    </PlatformShell>
  );
}
