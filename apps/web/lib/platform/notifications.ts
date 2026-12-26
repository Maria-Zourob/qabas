// الإشعارات داخل المنصة: النوع + بيانات تجريبية لكل دور (الحقيقية تنشئها القاعدة — migration 0005)
export type Notice = {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const n = (id: string, kind: string, title: string, body: string, link: string, min: number, read = false): Notice => ({
  id, kind, title, body, link, created_at: ago(min), read_at: read ? ago(min - 1) : null,
});

export function demoNotices(role: "admin" | "mentor" | "student"): Notice[] {
  if (role === "admin")
    return [
      n("n1", "task_review", "تقرير جلسة بانتظار مراجعتك", "تقرير جلسة الأسبوع 4 — المتغيّرات", "/board?quick=review", 12),
      n("n2", "application_new", "طلب تسجيل جديد", "نور قديح — الصف 9، رفح", "/admin/applications", 95),
      n("n3", "message_new", "رسالة جديدة من مؤسسة الأمل", "حابين نتعاون معكم بتوفير أجهزة...", "/admin/messages", 240),
      n("n4", "task_comment", "ملاحظة جديدة من سارة", "«تقرير جلسة الأسبوع 4 — رفح»: الكهرباء قطعت نص الجلسة", "/board", 60 * 26, true),
    ];
  if (role === "mentor")
    return [
      n("n1", "submission_new", "تسليم جديد من آدم", "الأسبوع 4: «المتاهة»", "/mentor#review", 8),
      n("n2", "task_comment", "ملاحظة جديدة من ماريا", "«تقرير جلسة الأسبوع 4»: ممتاز، بس أضف صورة", "/board", 50),
      n("n3", "task_done", "اعتُمدت مهمتك ✓ — 5 من 5", "تقرير جلسة الأسبوع 3 — الشروط", "/board", 60 * 30, true),
    ];
  return [
    n("n1", "submission_reviewed", "أضأت شعلة جديدة 🔥", "راجع المدرب لعبتك «سباق الأرانب» — شغل رائع!", "/student", 20),
    n("n2", "week_published", "مهمة الأسبوع 5 صارت متاحة ✨", "الدوال", "/student", 60 * 5),
    n("n3", "submission_changes", "لعبتك تحتاج تعديلًا بسيطًا", "«ألوان متغيّرة» — جرّب تضيف صوت", "/student", 60 * 50, true),
  ];
}

/** «قبل 5 دقائق» */
export function timeAgo(iso: string, now = Date.now()) {
  const m = Math.max(0, Math.round((now - +new Date(iso)) / 60_000));
  if (m < 1) return "الآن";
  if (m < 60) return m === 1 ? "قبل دقيقة" : m === 2 ? "قبل دقيقتين" : `قبل ${m} ${m <= 10 ? "دقائق" : "دقيقة"}`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "قبل ساعة" : h === 2 ? "قبل ساعتين" : `قبل ${h} ${h <= 10 ? "ساعات" : "ساعة"}`;
  const d = Math.round(h / 24);
  if (d < 7) return d === 1 ? "أمس" : d === 2 ? "قبل يومين" : `قبل ${d} ${d <= 10 ? "أيام" : "يومًا"}`;
  return new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" });
}
