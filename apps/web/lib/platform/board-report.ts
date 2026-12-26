// تقرير الجلسات الشهري للإدارة — دوال نقية (تُختبر في board-report.test.ts)
import { TASK_STATUS_LABELS, type Group, type Profile, type Task, type Week } from "@qabas/shared";

export type ReportInput = {
  tasks: Pick<Task, "id" | "kind" | "status" | "title" | "assignee_id" | "group_id" | "week_id" | "session_date" | "present_ids" | "rating" | "photos" | "covered" | "due_date" | "created_at">[];
  people: Pick<Profile, "id" | "full_name" | "role" | "group_id">[];
  groups: Pick<Group, "id" | "name" | "mentor_id">[];
  weeks: Pick<Week, "id" | "number" | "title">[];
};

const DAY = 86_400_000;
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const avgInt = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

/** تاريخ الجلسة (YYYY-MM-DD)، وإن لم يُحدَّد فيوم إنشاء التقرير */
const sessionDay = (t: ReportInput["tasks"][number]) => t.session_date ?? t.created_at.slice(0, 10);

/** الأشهر التي فيها تقارير، من الأحدث للأقدم (YYYY-MM) */
export function reportMonths(input: ReportInput, now = new Date()) {
  const set = new Set(input.tasks.filter((t) => t.kind === "session_report").map((t) => sessionDay(t).slice(0, 7)));
  set.add(now.toISOString().slice(0, 7));
  return [...set].sort().reverse();
}

export function monthReport(input: ReportInput, month: string) {
  const name = (id: string | null) => input.people.find((p) => p.id === id)?.full_name ?? "الإدارة";
  const size = (gid: string | null) => input.people.filter((p) => p.role === "student" && p.group_id === gid).length;

  const rows = input.tasks
    .filter((t) => t.kind === "session_report" && sessionDay(t).startsWith(month))
    .map((t) => {
      const day = sessionDay(t);
      const groupSize = size(t.group_id);
      // التأخير: كم يوم بين الجلسة وكتابة التقرير (يومان مسموحان)
      const lateDays = Math.max(0, Math.floor((+new Date(t.created_at) - +new Date(`${day}T23:59:59Z`)) / DAY));
      const week = input.weeks.find((w) => w.id === t.week_id);
      return {
        id: t.id,
        date: day,
        group: input.groups.find((g) => g.id === t.group_id)?.name ?? "—",
        trainerId: t.assignee_id,
        trainer: name(t.assignee_id),
        week: week ? `${week.number} — ${week.title}` : "—",
        present: t.present_ids.length,
        groupSize,
        attendance: pct(t.present_ids.length, groupSize),
        rating: t.rating,
        status: t.status,
        statusLabel: TASK_STATUS_LABELS[t.status],
        photos: t.photos.length,
        onTime: lateDays <= 2,
        lateDays,
        covered: t.covered ?? "",
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const trainerIds = [...new Set(rows.map((r) => r.trainerId ?? ""))];
  const perTrainer = trainerIds
    .map((id) => {
      const mine = rows.filter((r) => (r.trainerId ?? "") === id);
      return {
        id,
        name: mine[0]?.trainer ?? "الإدارة",
        reports: mine.length,
        avgAttendance: avgInt(mine.map((r) => r.attendance)),
        avgRating: avg(mine.filter((r) => r.rating).map((r) => r.rating!)),
        onTimeRate: pct(mine.filter((r) => r.onTime).length, mine.length),
        waiting: mine.filter((r) => r.status === "in_review").length,
      };
    })
    .sort((a, b) => b.reports - a.reports);

  // مهام أخرى موعدها في هذا الشهر
  const others = input.tasks.filter((t) => t.kind !== "session_report" && t.due_date?.startsWith(month));
  const today = new Date().toISOString().slice(0, 10);

  return {
    month,
    rows,
    perTrainer,
    totals: {
      reports: rows.length,
      approved: rows.filter((r) => r.status === "done").length,
      waiting: rows.filter((r) => r.status === "in_review").length,
      avgAttendance: avgInt(rows.map((r) => r.attendance)),
      avgRating: avg(rows.filter((r) => r.rating).map((r) => r.rating!)),
      onTimeRate: pct(rows.filter((r) => r.onTime).length, rows.length),
      photos: rows.reduce((n, r) => n + r.photos, 0),
      tasksDone: others.filter((t) => t.status === "done").length,
      tasksOverdue: others.filter((t) => t.status !== "done" && t.due_date! < today).length,
    },
  };
}
export type MonthReport = ReturnType<typeof monthReport>;

/** CSV يفتح في Excel بالعربي (BOM + فواصل) */
export function reportCsv(r: MonthReport) {
  const head = ["التاريخ", "المجموعة", "المدرب", "الأسبوع", "الحضور", "من أصل", "نسبة الحضور %", "التقييم", "الحالة", "صور", "في الموعد", "ماذا أنجزوا"];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [head, ...r.rows.map((x) => [x.date, x.group, x.trainer, x.week, x.present, x.groupSize, x.attendance, x.rating ?? "", x.statusLabel, x.photos, x.onTime ? "نعم" : `متأخر ${x.lateDays} يوم`, x.covered])];
  return "\uFEFF" + lines.map((l) => l.map(esc).join(",")).join("\r\n");
}

/** اسم الشهر بالعربي: «ديسمبر 2026» */
export const monthLabel = (m: string) =>
  new Date(`${m}-15T12:00:00Z`).toLocaleDateString("ar-EG-u-nu-latn", { month: "long", year: "numeric" });

export const shiftMonth = (m: string, by: number) => {
  const [y, mo] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + by, 1));
  return d.toISOString().slice(0, 7);
};
