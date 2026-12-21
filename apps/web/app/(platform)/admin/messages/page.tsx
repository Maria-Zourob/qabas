import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getDashboardStats, listMessages, getCurrentUser } from "@/lib/platform/data";
import { MessagesList } from "./list";

export const metadata: Metadata = { title: "الرسائل" };

export default async function MessagesPage() {
  const me = await getCurrentUser("admin");
  const [msgs, stats] = await Promise.all([listMessages(), getDashboardStats()]);
  return (
    <PlatformShell
      role="admin"
      active="messages"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead title="الرسائل" text="رسائل «تواصل معنا»، وطلبات الانضمام للفريق، وطلبات الشراكة." />
      <MessagesList initial={msgs} />
    </PlatformShell>
  );
}
