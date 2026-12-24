import type { Metadata } from "next";
import { getCurrentUser, getInsightInput, listStudentsForMentor, listStudents } from "@/lib/platform/data";
import { SessionMode } from "./session";
import "./session.css";

export const metadata: Metadata = { title: "وضع الجلسة" };

// شاشة المدرب أثناء الجلسة الوجاهية: حضور بلمسة، مؤقت، صور، ملاحظات
// وعند الإنهاء يتحول كل هذا إلى «تقرير جلسة» على لوحة العمل تلقائيًا.
export default async function SessionPage() {
  const me = (await getCurrentUser("mentor"))!;
  const [input, students] = await Promise.all([getInsightInput(me), me.role === "admin" ? listStudents() : listStudentsForMentor(me.id)]);
  const weeks = input.weeks.filter((w) => w.published).sort((a, b) => a.number - b.number);
  const groups = input.groups.map((g) => {
    const done = new Set(input.reports.filter((r) => r.group_id === g.id).map((r) => r.week_id));
    // الأسبوع المقترح: أول أسبوع منشور لم يُكتب له تقرير، وإلا آخر أسبوع
    const next = weeks.find((w) => !done.has(w.id)) ?? weeks[weeks.length - 1];
    return { id: g.id, name: g.name, suggestedWeek: next?.id ?? "" };
  });

  return (
    <SessionMode
      mentorName={me.full_name}
      groups={groups}
      weeks={weeks.map((w) => ({ id: w.id, number: w.number, title: w.title }))}
      students={students.map((s) => ({ id: s.id, name: s.full_name, group: s.group_id ?? "", avatar: s.avatar_url ?? null }))}
    />
  );
}
