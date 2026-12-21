import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getDashboardStats, listApplications, listGroups, getCurrentUser } from "@/lib/platform/data";
import { ApplicationsTable } from "./table";

export const metadata: Metadata = { title: "طلبات التسجيل" };

export default async function ApplicationsPage() {
  const me = await getCurrentUser("admin");
  const [apps, groups, stats] = await Promise.all([listApplications(), listGroups(), getDashboardStats()]);
  return (
    <PlatformShell
      role="admin"
      active="applications"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead
        title="طلبات التسجيل"
        text="كل من سجّل اهتمامه بالبرنامج الأول. تواصلوا مع ولي الأمر، ثم اقبلوا الطالب لإنشاء حسابه."
      />
      <ApplicationsTable initial={apps} groups={groups} />
    </PlatformShell>
  );
}
