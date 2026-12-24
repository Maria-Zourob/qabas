import { describe, expect, it } from "vitest";
import type { Group, Week } from "@qabas/shared";
import { attendanceOf, digestText, impactStats, parentCard, parentMessage, studentsAtRisk, weekDigest, type InsightInput } from "./insights";

const now = new Date("2026-12-21T18:00:00Z");
const ago = (d: number) => new Date(+now - d * 86_400_000).toISOString();
const week = (n: number, daysAgo: number): Week =>
  ({ id: `w${n}`, number: n, title: `أسبوع ${n}`, summary: null, video_url: null, published: true, created_at: ago(daysAgo) }) as unknown as Week;
const stu = (id: string, name: string, extra: Record<string, unknown> = {}) => ({ id, full_name: name, username: id, group_id: "g1", area: "خان يونس", grade: 8 as 8 | 9, public_portfolio: false, ...extra }) as InsightInput["students"][number];
const rep = (id: string, week_id: string, daysAgo: number, present: string[]) => ({
  id, status: "done" as const, group_id: "g1", week_id, session_date: ago(daysAgo).slice(0, 10), present_ids: present, assignee_id: "m1", rating: 4, created_at: ago(daysAgo),
});
const sub = (id: string, student_id: string, week_id: string, status: "submitted" | "reviewed" | "needs_changes", daysAgo = 10) => ({
  id, student_id, week_id, title: `لعبة ${id}`, status, mentor_feedback: null, game_url: "https://x.y", created_at: ago(daysAgo), updated_at: ago(daysAgo),
});

const base = (): InsightInput => ({
  now,
  students: [stu("a", "سارة أحمد", { public_portfolio: true }), stu("b", "يوسف خليل", { grade: 9 }), stu("c", "ليان منصور", { area: "رفح" })],
  groups: [{ id: "g1", name: "الشعلة", mentor_id: "m1", created_at: ago(30) } as Group],
  weeks: [week(1, 21), week(2, 14), week(3, 7), { ...week(4, 1), published: false }],
  reports: [rep("r1", "w1", 20, ["a", "b", "c"]), rep("r2", "w2", 13, ["a", "b"]), rep("r3", "w3", 6, ["a"])],
  submissions: [sub("1", "a", "w1", "reviewed"), sub("2", "a", "w3", "reviewed", 2), sub("3", "b", "w2", "needs_changes", 9), sub("4", "c", "w1", "submitted")],
  guardians: { c: { name: "رامي", phone: "0592223334" } },
  trainers: [{ id: "m1", full_name: "عبد الرحمن" }],
  certificates: 1,
});

describe("الحضور", () => {
  it("يحسب الحضور والغياب المتتالي", () => {
    const att = attendanceOf(base(), "c");
    expect(att).toMatchObject({ attended: 1, total: 3, rate: 33, missedInARow: 2 });
    expect(attendanceOf(base(), "a").missedInARow).toBe(0);
  });
});

describe("الإنذار المبكر", () => {
  it("يلتقط الغياب المتكرر + عدم التسليم + التعديل العالق", () => {
    const risk = studentsAtRisk(base());
    const c = risk.find((r) => r.student.id === "c")!;
    expect(c.level).toBe("high");
    expect(c.reasons.map((r) => r.code)).toEqual(["absent", "no_submission"]);
    expect(c.guardian?.phone).toBe("0592223334");
    const b = risk.find((r) => r.student.id === "b")!;
    expect(b.reasons.map((r) => r.code)).toEqual(["stuck"]);
    expect(b.level).toBe("medium");
    expect(risk.find((r) => r.student.id === "a")).toBeUndefined();
    expect(risk[0].student.id).toBe("c"); // الأعلى خطرًا أولًا
  });
  it("لا يعاقب على أسبوع نُشر للتو", () => {
    const i = base();
    i.reports = [rep("r1", "w1", 20, ["a", "b"]), rep("r2", "w2", 1, ["a", "b"])]; // جلسة الأسبوع 2 كانت أمس
    expect(studentsAtRisk(i).find((r) => r.student.id === "c")?.reasons.some((r) => r.code === "no_submission")).toBeFalsy();
  });
});

describe("بطاقة ولي الأمر", () => {
  it("تعرض آخر أسبوع منشور فقط", () => {
    const c = parentCard(base(), "a")!;
    expect(c.week?.number).toBe(3);
    expect(c.attendedThisWeek).toBe(true);
    expect(c.game?.title).toBe("لعبة 2");
    expect(c.flames).toBe(2);
    expect(c.firstName).toBe("سارة");
    expect(parentMessage(c)).toContain("«لعبة 2»");
  });
  it("الغياب يظهر في الرسالة", () => {
    const c = parentCard(base(), "c")!;
    expect(c.attendedThisWeek).toBe(false);
    expect(c.game).toBeNull();
    expect(parentMessage(c)).toContain("رامي");
    expect(parentMessage(c)).toContain("غياب");
  });
  it("طالب غير موجود", () => expect(parentCard(base(), "zz")).toBeNull());
});

describe("الملخص الأسبوعي", () => {
  it("يحسب آخر 7 أيام فقط", () => {
    const d = weekDigest(base());
    expect(d.sessions).toBe(1);
    expect(d.attendanceRate).toBe(33);
    expect(d.submitted).toBe(1);
    expect(d.reviewed).toBe(1);
    expect(d.waitingReview).toBe(1);
    expect(d.groupsWithoutReport).toEqual([]);
    expect(d.atRisk.length).toBe(2);
    expect(digestText(d)).toContain("ليان منصور");
  });
  it("ينبّه لمجموعة بلا تقرير", () => {
    const i = base();
    i.reports = i.reports.slice(0, 2);
    expect(weekDigest(i).groupsWithoutReport[0]).toMatchObject({ name: "الشعلة", trainer: "عبد الرحمن" });
  });
});

describe("تقرير الأثر", () => {
  it("مجاميع فقط، والألعاب المعروضة من ملفات منشورة", () => {
    const s = impactStats(base());
    expect(s).toMatchObject({ students: 3, sessions: 3, attendanceRate: 67, games: 4, reviewedGames: 2, weeksDelivered: 3, certificates: 1 });
    expect(s.grades).toEqual({ 8: 2, 9: 1 });
    expect(s.areas[0]).toEqual({ name: "خان يونس", count: 2 });
    expect(s.showcase.every((g) => g.firstName === "سارة")).toBe(true);
    expect(JSON.stringify(s)).not.toContain("0592223334");
    expect(JSON.stringify(s)).not.toContain("أحمد"); // لا أسماء كاملة
  });
});
