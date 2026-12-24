// إيميل «ملخص الأسبوع» للفريق — يستعمل قالب إيميلات قبس نفسه
import { emailTemplate } from "@/lib/forms/email";
import type { WeekDigest } from "./insights";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://qabas-seven.vercel.app").replace(/\/$/, "");
const day = (x: Date) => x.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", timeZone: "Asia/Gaza" });

export function digestEmail(d: WeekDigest) {
  const subject = `ملخص قبس الأسبوعي — حضور ${d.attendanceRate}%${d.atRisk.length ? ` · ${d.atRisk.length} يحتاجون متابعة` : ""}`;
  const html = emailTemplate(
    "📊 ملخص الأسبوع",
    {
      الفترة: `${day(d.from)} – ${day(d.to)}`,
      الجلسات: `${d.sessions} جلسات · الحضور ${d.attendanceRate}%`,
      "حسب المجموعة": d.perGroup.map((g) => `${g.name}: ${g.sessions ? `${g.attendance}%` : "لا جلسة"}`).join("\n"),
      التسليمات: `${d.submitted} جديدة · ${d.reviewed} تمت مراجعتها · ${d.waitingReview} بانتظار المراجعة`,
      "بدون تقرير جلسة": d.groupsWithoutReport.map((g) => g.name + (g.trainer ? ` (${g.trainer})` : "")).join("\n") || "لا أحد ✓",
      "يحتاجون متابعة": d.atRisk.map((r) => `${r.student.full_name} — ${r.reasons.map((x) => x.text).join("، ")}`).join("\n") || "لا أحد ✓",
    },
    [{ label: "افتح الملخص", href: `${SITE}/admin/digest`, primary: true }],
  ).replace("وصلت من نماذج موقع قبس", "يصل كل خميس من منصة قبس");
  return { subject, html };
}
