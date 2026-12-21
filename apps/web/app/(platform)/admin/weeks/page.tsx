import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, getDashboardStats, listWeeks, weekSubmissionCounts } from "@/lib/platform/data";
import { WeeksEditor } from "./editor";

export const metadata: Metadata = { title: "الأسابيع والمهام" };

export default async function WeeksPage() {
  const me = await getCurrentUser("admin");
  const [weeks, counts, stats] = await Promise.all([listWeeks(), weekSubmissionCounts(), getDashboardStats()]);
  return (
    <PlatformShell
      role="admin"
      active="weeks"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead
        title="الأسابيع والمهام"
        text="ما يراه الطلاب كل أسبوع. الأسبوع «المنشور» فقط يظهر لهم — انشروا أسبوعًا جديدًا يوم اللقاء."
      />
      <WeeksEditor initial={weeks} counts={counts} />
    </PlatformShell>
  );
}
