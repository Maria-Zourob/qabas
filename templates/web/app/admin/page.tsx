// مثال: صفحة الداشبورد تقرأ الأرقام من @qabas/api (نفس الدالة ستُستخدم في التطبيق)
import { getDashboardStats } from "@qabas/api";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHome() {
  const stats = await getDashboardStats(await createClient());
  const cards = [
    { label: "طلبات جديدة", value: stats.newApplications, href: "/admin/applications" },
    { label: "الطلاب", value: stats.students, href: "/admin/students" },
    { label: "تسليمات بانتظار المراجعة", value: stats.pendingReviews, href: "/mentor" },
    { label: "رسائل غير مقروءة", value: stats.unreadMessages, href: "/admin/messages" },
  ];
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="font-heading text-3xl text-purple">لوحة الإدارة</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <a key={c.label} href={c.href} className="rounded-md border border-purple/10 bg-white p-5">
            <div className="text-3xl font-bold text-ink">{c.value}</div>
            <div className="mt-1 text-sm text-ink-muted">{c.label}</div>
          </a>
        ))}
      </div>
    </main>
  );
}
