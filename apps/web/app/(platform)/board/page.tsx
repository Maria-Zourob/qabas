import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { DEMO, getBoard, getCurrentUser, getDashboardStats } from "@/lib/platform/data";
import { Board } from "./board";
import "./board.css";

export const metadata: Metadata = { title: "لوحة العمل" };

type Props = { searchParams: Promise<{ as?: string }> };

export default async function BoardPage({ searchParams }: Props) {
  // الوضع التجريبي: ?as=mentor لمعاينة اللوحة كمدرب. الوضع الحقيقي: حسب الحساب الداخل
  const as = (await searchParams).as === "mentor" ? "mentor" : "admin";
  const me = (await getCurrentUser(as))!;
  const [board, stats] = await Promise.all([getBoard(me), me.role === "admin" ? getDashboardStats() : null]);
  const isAdmin = me.role === "admin";

  return (
    <PlatformShell
      role={me.role}
      active="board"
      user={{ name: me.full_name, avatar: me.avatar_url, username: me.username }}
      counts={stats ? { applications: stats.newApplications, messages: stats.unreadMessages } : undefined}
    >
      <PageHead
        title="لوحة العمل"
        text={
          isAdmin
            ? "مهام المدربين وتقارير الجلسات. راجع ما ينتظرك، قيّم، واعتمد."
            : "مهامك وتقارير جلساتك. اسحب البطاقة بين الأعمدة، وأرسلها للمراجعة لما تخلص."
        }
        action={
          DEMO ? (
            <a className="pf-btn sm ghost" href={isAdmin ? "/board?as=mentor" : "/board"}>
              معاينة كـ{isAdmin ? "مدرب" : "إدارة"}
            </a>
          ) : undefined
        }
      />
      <Board me={{ id: me.id, role: me.role, name: me.full_name }} data={board} />
    </PlatformShell>
  );
}
