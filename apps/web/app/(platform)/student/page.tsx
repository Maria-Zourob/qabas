import type { Metadata } from "next";
import { PlatformShell } from "@/components/platform/shell";
import { demoUsers, getProfile, listSubmissionsFor, listWeeks } from "@/lib/platform/data";
import { StudentHome } from "./home";

export const metadata: Metadata = { title: "صفحتي" };

export default async function StudentPage() {
  const me = (await getProfile(demoUsers.student))!;
  const [weeks, subs] = await Promise.all([listWeeks(), listSubmissionsFor(me.id)]);
  return (
    <PlatformShell role="student" active="home" user={{ name: me.full_name }}>
      <StudentHome me={me} weeks={weeks.filter((w) => w.published)} subs={subs} />
    </PlatformShell>
  );
}
