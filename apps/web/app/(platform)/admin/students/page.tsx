import type { Metadata } from "next";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, getDashboardStats, listApplications, listGroups, listMentors, listStudents, listWeeks, reviewedCountByStudent } from "@/lib/platform/data";
import { StudentsAdmin } from "./students-admin";

export const metadata: Metadata = { title: "الطلاب والمجموعات" };

export default async function StudentsPage() {
  const me = await getCurrentUser("admin");
  const [students, groups, mentors, weeks, stats, reviewed, apps] = await Promise.all([
    listStudents(),
    listGroups(),
    listMentors(),
    listWeeks(),
    getDashboardStats(),
    reviewedCountByStudent(),
    listApplications(),
  ]);
  const published = weeks.filter((w) => w.published).length;
  // ولي الأمر من طلب التسجيل (للتصدير ورسالة كلمة السر فقط — الإدارة وحدها ترى هذه الصفحة)
  const guardians = Object.fromEntries(
    apps.filter((a) => a.student_id).map((a) => [a.student_id!, { name: a.guardian_name, phone: a.guardian_phone }]),
  );

  return (
    <PlatformShell
      role="admin"
      active="students"
      user={{ name: me?.full_name ?? "", avatar: me?.avatar_url }}
      counts={{ applications: stats.newApplications, messages: stats.unreadMessages }}
    >
      <PageHead title="الطلاب والمجموعات" text={`${count(students.length, "طالب", "طالبان", "طلاب")} في ${count(groups.length, "مجموعة", "مجموعتان", "مجموعات")} · ${count(published, "أسبوع منشور", "أسبوعان منشوران", "أسابيع منشورة")}`} />
      <StudentsAdmin
        students={students.map((s) => ({ id: s.id, full_name: s.full_name, username: s.username, grade: s.grade, area: s.area, group_id: s.group_id, avatar_url: s.avatar_url ?? null, public_portfolio: s.public_portfolio }))}
        groups={groups}
        mentors={mentors.map((m) => ({ id: m.id, full_name: m.full_name }))}
        reviewed={reviewed}
        published={published}
        guardians={guardians}
      />
    </PlatformShell>
  );
}

// العدد بصيغة عربية سليمة: طالب واحد · طالبان · 3 طلاب · 11 طالب
function count(n: number, one: string, two: string, few: string) {
  if (n === 1) return `${one} واحد`.replace("منشور واحد", "منشور").replace("مجموعة واحد", "مجموعة واحدة");
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : one}`;
}
