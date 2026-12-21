import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getDashboardStats, listMessages } from "@/lib/platform/data";
import { MessagesList } from "./list";

export const metadata: Metadata = { title: "الرسائل" };

export default async function MessagesPage() {
  const [msgs, stats] = await Promise.all([listMessages(), getDashboardStats()]);
  return (
    <PlatformShell
      role="admin"
      active="messages"
      user={{ name: "ماريا زعرب" }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead title="الرسائل" text="رسائل «تواصل معنا»، وطلبات الانضمام للفريق، وطلبات الشراكة." />
      <MessagesList initial={msgs} />
    </PlatformShell>
  );
}
