import { describe, expect, it } from "vitest";
import { monthLabel, monthReport, reportCsv, reportMonths, shiftMonth, type ReportInput } from "./board-report";

const task = (id: string, o: Partial<ReportInput["tasks"][number]>): ReportInput["tasks"][number] => ({
  id, kind: "session_report", status: "done", title: id, assignee_id: "m1", group_id: "g1", week_id: "w1",
  session_date: "2026-12-10", present_ids: [], rating: null, photos: [], covered: null, due_date: null, created_at: "2026-12-10T15:00:00Z", ...o,
});
const input: ReportInput = {
  people: [
    { id: "m1", full_name: "عبد الرحمن", role: "mentor", group_id: null },
    { id: "m2", full_name: "سارة", role: "mentor", group_id: null },
    ...["a", "b", "c", "d"].map((id) => ({ id, full_name: id, role: "student" as const, group_id: "g1" })),
    { id: "e", full_name: "e", role: "student", group_id: "g2" },
    { id: "f", full_name: "f", role: "student", group_id: "g2" },
  ],
  groups: [{ id: "g1", name: "الأولى", mentor_id: "m1" }, { id: "g2", name: "الثانية", mentor_id: "m2" }],
  weeks: [{ id: "w1", number: 1, title: "التسلسل" }, { id: "w2", number: 2, title: "التكرار" }],
  tasks: [
    task("r1", { present_ids: ["a", "b", "c", "d"], rating: 5, photos: ["x", "y"] }),
    task("r2", { session_date: "2026-12-17", week_id: "w2", present_ids: ["a", "b"], rating: 3, created_at: "2026-12-22T10:00:00Z", covered: 'لعبة "المطر", والتكرار' }),
    task("r3", { assignee_id: "m2", group_id: "g2", status: "in_review", present_ids: ["e"], created_at: "2026-12-11T09:00:00Z" }),
    task("old", { session_date: "2026-11-20", created_at: "2026-11-20T10:00:00Z" }),
    task("p1", { kind: "prep", session_date: null, due_date: "2026-12-05", status: "todo" }),
  ],
};

describe("تقرير الشهر", () => {
  const r = monthReport(input, "2026-12");
  it("يأخذ تقارير الشهر فقط مرتبة بالتاريخ", () => {
    expect(r.rows.map((x) => x.id)).toEqual(["r1", "r3", "r2"]);
  });
  it("الحضور والتأخير", () => {
    expect(r.rows[0]).toMatchObject({ attendance: 100, present: 4, groupSize: 4, onTime: true, week: "1 — التسلسل" });
    const late = r.rows.find((x) => x.id === "r2")!;
    expect(late).toMatchObject({ attendance: 50, onTime: false, lateDays: 4 });
  });
  it("ملخص كل مدرب", () => {
    expect(r.perTrainer[0]).toMatchObject({ name: "عبد الرحمن", reports: 2, avgAttendance: 75, avgRating: 4, onTimeRate: 50, waiting: 0 });
    expect(r.perTrainer[1]).toMatchObject({ name: "سارة", reports: 1, avgAttendance: 50, avgRating: null, waiting: 1 });
  });
  it("المجاميع", () => {
    expect(r.totals).toMatchObject({ reports: 3, approved: 2, waiting: 1, photos: 2, avgRating: 4, onTimeRate: 67, tasksOverdue: 1 });
  });
  it("CSV يفتح في Excel بالعربي ويهرب الفواصل وعلامات التنصيص", () => {
    const csv = reportCsv(r);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.split("\r\n")).toHaveLength(4);
    expect(csv).toContain('"لعبة ""المطر"", والتكرار"');
    expect(csv).toContain("متأخر 4 يوم");
  });
  it("الأشهر والتنقل", () => {
    expect(reportMonths(input, new Date("2026-12-25"))).toEqual(["2026-12", "2026-11"]);
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(monthLabel("2026-12")).toContain("2026");
  });
});
