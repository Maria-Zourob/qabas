import type { Metadata } from "next";
import Link from "next/link";
import { Badge, fmtDate, PageHead, PlatformShell } from "@/components/platform/shell";
import { AtRisk } from "@/components/platform/at-risk";
import { getDashboardStats, getInsightInput, listApplications, listMessages, listPendingReviews, getCurrentUser } from "@/lib/platform/data";
import { studentsAtRisk } from "@/lib/platform/insights";

export const metadata: Metadata = { title: "لوحة الإدارة" };

const KIND: Record<string, string> = { contact: "تواصل", join: "انضمام", partner: "شراكة" };

export default async function AdminHome() {
  const me = await getCurrentUser("admin");
  const [stats, apps, msgs, pending, insight] = await Promise.all([
    getDashboardStats(),
    listApplications(),
    listMessages(),
    listPendingReviews(),
    me ? getInsightInput(me) : null,
  ]);
  const risks = insight ? studentsAtRisk(insight) : [];
  const cards = [
    { label: "طلبات جديدة", value: stats.newApplications, href: "/admin/applications", hot: true },
    { label: "الطلاب", value: stats.students, href: "/admin/students" },
    { label: "تسليمات بانتظار المراجعة", value: stats.pendingReviews, href: "/admin/students" },
    { label: "رسائل غير مقروءة", value: stats.unreadMessages, href: "/admin/messages", hot: true },
  ];

  return (
    <PlatformShell
      role="admin"
      active="home"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead title={`أهلًا ${me?.full_name.split(" ")[0] ?? ""}`} text="هذا ما حدث في قبس مؤخرًا." />
      <div className="pf-grid pf-stats">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`pf-card pf-stat${c.hot && c.value ? " hot" : ""}`}>
            <b>{c.value}</b>
            <span>{c.label}</span>
          </Link>
        ))}
      </div>
      <AtRisk risks={risks} from={me?.full_name ?? "قبس"} showGroup limit={4} />
      <div className="pf-two" style={{ marginTop: 22 }}>
        <section className="pf-card">
          <h2>
            آخر طلبات التسجيل <Link href="/admin/applications">عرض الكل ←</Link>
          </h2>
          <div className="pf-table-wrap">
            <table className="pf-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>الصف</th>
                  <th>المنطقة</th>
                  <th>التاريخ</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {apps.slice(0, 6).map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700 }}>{a.student_name}</td>
                    <td>{a.grade}</td>
                    <td>{a.area}</td>
                    <td className="pf-muted">{fmtDate(a.created_at)}</td>
                    <td>
                      <Badge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <section className="pf-card">
            <h2>
              رسائل جديدة <Link href="/admin/messages">الكل ←</Link>
            </h2>
            <ul className="pf-list">
              {msgs
                .filter((m) => !m.is_read)
                .map((m) => (
                  <li key={m.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <b style={{ fontSize: 15 }}>{m.name}</b>
                      <span className="pf-muted">{KIND[m.kind]}</span>
                    </div>
                    <p style={{ margin: "6px 0 0", color: "#4F4562", fontSize: 14, lineHeight: 1.7 }}>{m.body}</p>
                  </li>
                ))}
            </ul>
          </section>
          <section className="pf-card">
            <h2>بانتظار المراجعة</h2>
            <ul className="pf-list">
              {pending.map((s) => (
                <li key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span>
                    <b style={{ fontSize: 15 }}>{s.student.full_name}</b>
                    <span className="pf-muted"> · الأسبوع {s.week.number}</span>
                  </span>
                  <span className="pf-muted">{s.title}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PlatformShell>
  );
}
