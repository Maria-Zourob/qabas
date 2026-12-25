import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, PageHead, PlatformShell } from "@/components/platform/shell";
import { PublicToggle } from "./public-toggle";
import { getDashboardStats, listGroups, listMentors, listStudents, listSubmissionsFor, listWeeks, getCurrentUser } from "@/lib/platform/data";

export const metadata: Metadata = { title: "الطلاب والمجموعات" };

export default async function StudentsPage() {
  const me = await getCurrentUser("admin");
  const [students, groups, mentors, weeks, stats] = await Promise.all([
    listStudents(),
    listGroups(),
    listMentors(),
    listWeeks(),
    getDashboardStats(),
  ]);
  const progress = await Promise.all(students.map((s) => listSubmissionsFor(s.id)));
  const published = weeks.filter((w) => w.published).length;

  return (
    <PlatformShell
      role="admin"
      active="students"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead title="الطلاب والمجموعات" text={`${count(students.length, "طالب", "طالبان", "طلاب")} في ${count(groups.length, "مجموعة", "مجموعتان", "مجموعات")} · ${count(published, "أسبوع منشور", "أسبوعان منشوران", "أسابيع منشورة")}`} />
      {[
        ...groups,
        // الطلاب غير المربوطين بمجموعة (مثلًا: قُبلوا بدون اختيار مجموعة)
        ...(students.some((s) => !groups.some((g) => g.id === s.group_id))
          ? [{ id: "__none", name: "بدون مجموعة", mentor_id: null, created_at: "" }]
          : []),
      ].map((g) => {
        const mentor = mentors.find((m) => m.id === g.mentor_id);
        const members =
          g.id === "__none" ? students.filter((s) => !groups.some((x) => x.id === s.group_id)) : students.filter((s) => s.group_id === g.id);
        return (
          <section key={g.id} className="pf-card">
            <h2>
              {g.name}
              <span className="pf-muted" style={{ fontFamily: "Tajawal", fontWeight: 500 }}>
                المدرب: {mentor?.full_name ?? "—"}
              </span>
            </h2>
            <div className="pf-table-wrap">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>الطالب</th>
                    <th>اسم المستخدم</th>
                    <th>الصف</th>
                    <th>التقدّم</th>
                    <th>ملف الإنجاز</th>
                    <th>نشر للعامة</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((s) => {
                    const subs = progress[students.indexOf(s)];
                    const done = subs.filter((x) => x.status === "reviewed").length;
                    return (
                      <tr key={s.id}>
                        <td>
                          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <Avatar name={s.full_name} src={s.avatar_url} size={32} />
                            <b>{s.full_name}</b>
                          </span>
                        </td>
                        <td dir="ltr" style={{ textAlign: "right" }} className="pf-muted">
                          {s.username}
                        </td>
                        <td>{s.grade}</td>
                        <td style={{ minWidth: 160 }}>
                          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ flex: 1, height: 6, borderRadius: 6, background: "#F1EADF", overflow: "hidden" }}>
                              <span style={{ display: "block", height: "100%", width: `${(done / published) * 100}%`, background: "#F9B562" }} />
                            </span>
                            <span className="pf-muted">
                              {done}/{published}
                            </span>
                          </span>
                        </td>
                        <td>
                          <Link className="pf-btn sm" href={`/portfolio/${s.username}`}>
                            عرض
                          </Link>
                        </td>
                        <td>
                          <PublicToggle studentId={s.id} name={s.full_name} initial={s.public_portfolio} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </PlatformShell>
  );
}

// العدد بصيغة عربية سليمة: طالب واحد · طالبان · 3 طلاب · 11 طالب
function count(n: number, one: string, two: string, few: string) {
  if (n === 1) return `${one} واحد`.replace("منشور واحد", "منشور").replace("مجموعة واحد", "مجموعة واحدة");
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : one}`;
}
