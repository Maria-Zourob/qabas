// تحليلات المنصة — دوال «نقية» (بدون قاعدة بيانات): تأخذ البيانات وترجع الأرقام.
// منها يُبنى: الإنذار المبكر، بطاقة ولي الأمر، الملخص الأسبوعي، وتقرير الأثر.
// نقية = سهلة الاختبار (insights.test.ts) وتعمل مع البيانات التجريبية والحقيقية بنفس الطريقة.
import type { Group, Profile, Submission, Task, Week } from "@qabas/shared";

export type InsightStudent = Pick<Profile, "id" | "full_name" | "username" | "group_id" | "area" | "grade" | "public_portfolio">;
export type InsightSubmission = Pick<Submission, "id" | "student_id" | "week_id" | "title" | "status" | "mentor_feedback" | "game_url" | "created_at" | "updated_at">;
export type InsightReport = Pick<Task, "id" | "status" | "group_id" | "week_id" | "session_date" | "present_ids" | "assignee_id" | "rating" | "created_at">;
export type Guardian = { name: string; phone: string };

export type InsightInput = {
  students: InsightStudent[];
  groups: Group[];
  weeks: Week[];
  submissions: InsightSubmission[];
  reports: InsightReport[]; // تقارير الجلسات فقط (kind = session_report)
  guardians: Record<string, Guardian>; // student_id → ولي الأمر
  trainers?: Pick<Profile, "id" | "full_name">[];
  certificates?: number;
  now: Date;
};

const DAY = 86_400_000;
/** الاسم الأول — مع الأسماء المركّبة: «عبد الرحمن»، «أبو بكر»... */
export function firstName(full: string) {
  const w = full.trim().split(/\s+/);
  return /^(عبد|أبو|ابو|أم|ام)$/.test(w[0]) && w[1] ? `${w[0]} ${w[1]}` : w[0];
}
const dateOf = (r: InsightReport) => new Date(r.session_date ? `${r.session_date}T12:00:00Z` : r.created_at);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** جلسات مجموعة الطالب مرتبة من الأقدم للأحدث، مع حضوره في كل واحدة */
export function attendanceOf(input: InsightInput, studentId: string) {
  const st = input.students.find((s) => s.id === studentId);
  const sessions = input.reports
    .filter((r) => st?.group_id && r.group_id === st.group_id)
    .sort((a, b) => +dateOf(a) - +dateOf(b))
    .map((r) => ({ report: r, present: r.present_ids.includes(studentId) }));
  const attended = sessions.filter((s) => s.present).length;
  // كم جلسة متتالية غاب في الآخر؟
  let missedInARow = 0;
  for (let i = sessions.length - 1; i >= 0 && !sessions[i].present; i--) missedInARow++;
  return { sessions, attended, total: sessions.length, rate: pct(attended, sessions.length), missedInARow };
}

export type RiskReason = { code: "absent" | "no_submission" | "stuck"; text: string };
export type Risk = { student: InsightStudent; level: "high" | "medium"; reasons: RiskReason[]; guardian?: Guardian; group?: string };

/** الإنذار المبكر: من ممكن ينقطع عن البرنامج، ولماذا */
export function studentsAtRisk(input: InsightInput): Risk[] {
  const weekNo = new Map(input.weeks.map((w) => [w.id, w.number]));
  const out: Risk[] = [];
  for (const st of input.students) {
    const reasons: RiskReason[] = [];
    const att = attendanceOf(input, st.id);
    if (att.missedInARow >= 2) reasons.push({ code: "absent", text: att.missedInARow === 2 ? "غياب عن آخر جلستين" : `غياب عن آخر ${att.missedInARow} جلسات` });
    const subs = input.submissions.filter((s) => s.student_id === st.id);
    // الأسبوع «مستحق» بعد ما تصير جلسته بثلاثة أيام — نعطي الطالب وقت يسلّم
    const due = [...new Set(att.sessions.filter((x) => x.report.week_id && +input.now - +dateOf(x.report) >= 3 * DAY).map((x) => x.report.week_id!))].slice(-2);
    if (due.length === 2 && !due.some((w) => subs.some((s) => s.week_id === w))) {
      reasons.push({ code: "no_submission", text: `لا تسليم للأسبوعين ${weekNo.get(due[0])} و${weekNo.get(due[1])}` });
    }
    const stuck = subs.find((s) => s.status === "needs_changes" && +input.now - +new Date(s.updated_at) >= 7 * DAY);
    if (stuck) reasons.push({ code: "stuck", text: `«${stuck.title}» تنتظر التعديل من أكثر من أسبوع` });
    if (!reasons.length) continue;
    out.push({
      student: st,
      level: reasons.length >= 2 || att.missedInARow >= 2 ? "high" : "medium",
      reasons,
      guardian: input.guardians[st.id],
      group: input.groups.find((g) => g.id === st.group_id)?.name,
    });
  }
  return out.sort((a, b) => (a.level === b.level ? b.reasons.length - a.reasons.length : a.level === "high" ? -1 : 1));
}

/** بطاقة الأسبوع لولي الأمر */
export function parentCard(input: InsightInput, studentId: string) {
  const st = input.students.find((s) => s.id === studentId);
  if (!st) return null;
  // آخر أسبوع صارت فيه جلسة للمجموعة؛ وإن لم توجد جلسات فآخر أسبوع منشور
  const published = input.weeks.filter((w) => w.published).sort((a, b) => b.number - a.number);
  const held = new Set(input.reports.filter((r) => r.group_id === st.group_id).map((r) => r.week_id));
  const week = published.find((w) => held.has(w.id)) ?? published[0];
  const session = input.reports.find((r) => r.group_id === st.group_id && r.week_id === week?.id);
  const sub = input.submissions.find((s) => s.student_id === st.id && s.week_id === week?.id);
  const flames = input.submissions.filter((s) => s.student_id === st.id && s.status === "reviewed").length;
  const att = attendanceOf(input, st.id);
  return {
    firstName: firstName(st.full_name),
    fullName: st.full_name,
    week: week ? { number: week.number, title: week.title } : null,
    attendedThisWeek: session ? session.present_ids.includes(st.id) : null, // null = ما في جلسة مسجّلة
    attendance: { attended: att.attended, total: att.total },
    game: sub ? { title: sub.title, status: sub.status, feedback: sub.mentor_feedback } : null,
    flames,
    totalWeeks: input.weeks.filter((w) => w.published).length,
    guardian: input.guardians[st.id],
  };
}
export type ParentCard = NonNullable<ReturnType<typeof parentCard>>;

/** رسالة واتساب ترافق البطاقة */
export function parentMessage(c: ParentCard) {
  const lines = [`مرحبًا ${c.guardian?.name ?? ""} 🌟`.trim(), `هذه بطاقة ${c.firstName} من قبس${c.week ? ` — الأسبوع ${c.week.number}: ${c.week.title}` : ""}.`];
  // صياغة بأسماء (حضور، غياب، لعبة) حتى تناسب الولد والبنت
  if (c.attendedThisWeek === true) lines.push(`✅ حضور جلسة هذا الأسبوع`);
  if (c.attendedThisWeek === false) lines.push(`⚠️ غياب عن جلسة هذا الأسبوع، وبنستنى الجلسة الجاية`);
  if (c.game) lines.push(`🎮 لعبة الأسبوع: «${c.game.title}»`);
  lines.push(`🔥 الشعلات حتى الآن: ${c.flames} من ${c.totalWeeks}`);
  return lines.join("\n");
}

/** الملخص الأسبوعي للفريق: آخر 7 أيام */
export function weekDigest(input: InsightInput) {
  const from = +input.now - 7 * DAY;
  const inRange = (iso: string) => +new Date(iso) >= from && +new Date(iso) <= +input.now;
  const sessions = input.reports.filter((r) => +dateOf(r) >= from && +dateOf(r) <= +input.now);
  const expected = sessions.reduce((n, r) => n + input.students.filter((s) => s.group_id === r.group_id).length, 0);
  const present = sessions.reduce((n, r) => n + r.present_ids.length, 0);
  const groupsWithout = input.groups.filter((g) => !sessions.some((r) => r.group_id === g.id));
  const submitted = input.submissions.filter((s) => inRange(s.created_at));
  const reviewed = input.submissions.filter((s) => s.status === "reviewed" && inRange(s.updated_at));
  const waiting = input.submissions.filter((s) => s.status === "submitted");
  const rated = input.reports.filter((r) => r.rating);
  return {
    from: new Date(from),
    to: input.now,
    sessions: sessions.length,
    attendanceRate: pct(present, expected),
    groupsWithoutReport: groupsWithout.map((g) => ({ id: g.id, name: g.name, trainer: input.trainers?.find((t) => t.id === g.mentor_id)?.full_name })),
    submitted: submitted.length,
    reviewed: reviewed.length,
    waitingReview: waiting.length,
    atRisk: studentsAtRisk(input),
    avgReportRating: rated.length ? Math.round((rated.reduce((a, r) => a + (r.rating ?? 0), 0) / rated.length) * 10) / 10 : null,
    perGroup: input.groups.map((g) => {
      const gs = sessions.filter((r) => r.group_id === g.id);
      const size = input.students.filter((s) => s.group_id === g.id).length;
      const pres = gs.reduce((n, r) => n + r.present_ids.length, 0);
      return { name: g.name, sessions: gs.length, attendance: pct(pres, size * gs.length), size };
    }),
  };
}
export type WeekDigest = ReturnType<typeof weekDigest>;

/** نص الملخص لواتساب أو الإيميل */
export function digestText(d: WeekDigest) {
  const day = (x: Date) => x.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" });
  const l = [
    `📊 ملخص قبس الأسبوعي (${day(d.from)} – ${day(d.to)})`,
    "",
    `• ${d.sessions} جلسات، والحضور ${d.attendanceRate}%`,
    `• ${d.submitted} تسليمات جديدة، و${d.reviewed} تمت مراجعتها، و${d.waitingReview} بانتظار المراجعة`,
  ];
  if (d.groupsWithoutReport.length)
    l.push(`• ⚠️ بدون تقرير جلسة: ${d.groupsWithoutReport.map((g) => g.name + (g.trainer ? ` (${g.trainer})` : "")).join("، ")}`);
  if (d.atRisk.length) {
    l.push("", `🚨 طلاب يحتاجون متابعة (${d.atRisk.length}):`);
    d.atRisk.forEach((r) => l.push(`- ${r.student.full_name}: ${r.reasons.map((x) => x.text).join("، ")}`));
  } else l.push("", "✅ لا طلاب معرّضين للانقطاع هذا الأسبوع.");
  return l.join("\n");
}

/** أرقام الأثر للعامة والمانحين — مجاميع فقط، بدون أي بيانات شخصية */
export function impactStats(input: InsightInput) {
  const areas = new Map<string, number>();
  input.students.forEach((s) => s.area && areas.set(s.area, (areas.get(s.area) ?? 0) + 1));
  const expected = input.reports.reduce((n, r) => n + input.students.filter((s) => s.group_id === r.group_id).length, 0);
  const present = input.reports.reduce((n, r) => n + r.present_ids.length, 0);
  const reviewed = input.submissions.filter((s) => s.status === "reviewed");
  return {
    students: input.students.length,
    grades: { 8: input.students.filter((s) => s.grade === 8).length, 9: input.students.filter((s) => s.grade === 9).length },
    areas: [...areas.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    groups: input.groups.length,
    trainers: input.trainers?.length ?? new Set(input.groups.map((g) => g.mentor_id).filter(Boolean)).size,
    sessions: input.reports.length,
    attendanceRate: pct(present, expected),
    games: input.submissions.length,
    reviewedGames: reviewed.length,
    weeksDelivered: input.weeks.filter((w) => w.published).length,
    certificates: input.certificates ?? 0,
    // ألعاب للعرض: من ملفات منشورة بموافقة الأهل فقط، بالاسم الأول
    showcase: reviewed
      .map((s) => ({ s, st: input.students.find((x) => x.id === s.student_id) }))
      .filter((x) => x.st?.public_portfolio && x.st.username)
      .slice(-6)
      .reverse()
      .map(({ s, st }) => ({ title: s.title, firstName: firstName(st!.full_name), username: st!.username!, url: s.game_url })),
  };
}
export type ImpactStats = ReturnType<typeof impactStats>;
