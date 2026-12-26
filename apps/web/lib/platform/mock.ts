// بيانات تجريبية للمنصة — تُستبدل تلقائيًا ببيانات Supabase لما تُضاف المفاتيح (انظري lib/platform/data.ts)
import type { Application, Certificate, Group, Message, Profile, Submission, Task, TaskComment, Week } from "@qabas/shared";

const iso = (daysAgo: number, h = 10) => new Date(Date.UTC(2026, 11, 21 - daysAgo, h, 15)).toISOString();

/** «اليوم» في البيانات التجريبية — ثابت حتى تبقى الأرقام والملخصات منطقية مهما مرّ الوقت */
export const DEMO_NOW = new Date(Date.UTC(2026, 11, 21, 18, 0));

export const mockWeeks: Week[] = [
  { id: "w1", number: 1, title: "أول خطوة: التسلسل", summary: "نرتّب الأوامر لنحرّك شخصية على الشاشة.", task: "اجعل شخصيتك تمشي وتقفز بترتيب صحيح.", video_url: null, published: true, created_at: iso(40) },
  { id: "w2", number: 2, title: "التكرار", summary: "نعيد خطوة دون أن نكتبها مرارًا.", task: "أضف حركة تتكرر: مطر يسقط أو نجمة تدور.", video_url: null, published: true, created_at: iso(33) },
  { id: "w3", number: 3, title: "الشروط", summary: "اللعبة تقرّر حسب ما يحدث.", task: "إذا لمست الشخصية النجمة تزيد النقاط.", video_url: null, published: true, created_at: iso(26) },
  { id: "w4", number: 4, title: "المتغيّرات", summary: "نحفظ النقاط والوقت.", task: "أضف عدّاد نقاط ووقتًا للعبة.", video_url: null, published: true, created_at: iso(19) },
  { id: "w5", number: 5, title: "الدوال", summary: "نجمع خطوات تحت اسم واحد.", task: "اكتب دالة للقفز واستخدمها في أكثر من مكان.", video_url: null, published: true, created_at: iso(12) },
  { id: "w6", number: 6, title: "لعبتك الأولى", summary: "نجمع كل ما تعلّمناه في لعبة كاملة.", task: "ابنِ لعبتك واعرضها في اللقاء الأخير.", video_url: null, published: false, created_at: iso(5) },
];

const p = (id: string, full_name: string, username: string, extra: Partial<Profile> = {}): Profile => ({
  id,
  role: "student",
  full_name,
  username,
  avatar_path: null,
  grade: 8,
  area: "خان يونس",
  group_id: "g1",
  bio: null,
  public_portfolio: false,
  created_at: iso(30),
  updated_at: iso(1),
  ...extra,
});

export const mockProfiles: Profile[] = [
  p("u-admin", "ماريا زعرب", "maria", { role: "admin", grade: null, area: null, group_id: null }),
  p("u-m1", "عبد الرحمن شعت", "abdulrahman", { role: "mentor", grade: null, group_id: null }),
  p("u-m2", "سارة عياش", "sara.a", { role: "mentor", grade: null, group_id: null }),
  p("s1", "سارة أحمد", "sara", { bio: "أحب الرسم وأحلم أصمّم ألعابًا للأطفال.", public_portfolio: true }),
  p("s2", "يوسف خليل", "yousef", { grade: 9 }),
  p("s3", "ليان منصور", "layan"),
  p("s4", "محمد أبو عودة", "mohammad", { grade: 9 }),
  p("s5", "جنى حمدان", "jana", { group_id: "g2", area: "رفح", public_portfolio: true }),
  p("s6", "آدم شبير", "adam", { group_id: "g2", area: "رفح", grade: 9, public_portfolio: true }),
  p("s7", "تالا النجار", "tala", { group_id: "g2", area: "دير البلح" }),
];

export const mockGroups: Group[] = [
  { id: "g1", name: "مجموعة الشعلة — خان يونس", mentor_id: "u-m1", created_at: iso(30) },
  { id: "g2", name: "مجموعة النجمة — رفح", mentor_id: "u-m2", created_at: iso(30) },
];

const s = (id: string, student_id: string, week: number, title: string, status: Submission["status"], extra: Partial<Submission> = {}): Submission => ({
  id,
  student_id,
  week_id: `w${week}`,
  title,
  game_url: "https://octostudio.org",
  description: null,
  cover_path: null,
  status,
  mentor_feedback: null,
  reviewed_by: null,
  reviewed_at: null,
  created_at: iso(30 - week * 5),
  updated_at: iso(30 - week * 5),
  ...extra,
});

export const mockSubmissions: Submission[] = [
  s("x1", "s1", 1, "قطة تمشي على الشاطئ", "reviewed", { description: "رسمت قطة تمشي وتقفز فوق الأمواج.", mentor_feedback: "ترتيب الأوامر ممتاز! جرّبي في المرة القادمة أن تجعلي القفزة أعلى.", reviewed_by: "u-m1", reviewed_at: iso(24) }),
  s("x2", "s1", 2, "مطر فوق غزة", "reviewed", { description: "قطرات مطر تسقط بلا توقف باستخدام التكرار.", mentor_feedback: "فكرة جميلة واستخدمتِ التكرار بذكاء.", reviewed_by: "u-m1", reviewed_at: iso(17) }),
  s("x3", "s1", 3, "اجمع النجوم", "reviewed", { description: "إذا لمست القطة النجمة تزيد النقاط.", mentor_feedback: "الشرط يعمل تمامًا. أحسنتِ!", reviewed_by: "u-m1", reviewed_at: iso(10) }),
  s("x4", "s1", 4, "سباق مع الوقت", "submitted", { description: "أضفت عدّادًا للوقت والنقاط." }),
  s("x5", "s2", 1, "صاروخ صغير", "reviewed", { mentor_feedback: "بداية قوية يا يوسف.", reviewed_by: "u-m1", reviewed_at: iso(23) }),
  s("x6", "s2", 2, "كرة ترتد", "needs_changes", { description: "الكرة ترتد لكن تتوقف أحيانًا.", mentor_feedback: "راجع شرط التوقف، الكرة يجب أن تكمل." }),
  s("x7", "s3", 1, "فراشة الحديقة", "reviewed", { mentor_feedback: "ألوان رائعة!", reviewed_by: "u-m1", reviewed_at: iso(22) }),
  s("x8", "s3", 2, "زهرة تدور", "submitted"),
  s("x9", "s4", 1, "سيارة في الشارع", "submitted"),
  s("x10", "s5", 1, "سمكة البحر", "reviewed", { mentor_feedback: "حركة السمكة ناعمة جدًا.", reviewed_by: "u-m2", reviewed_at: iso(21) }),
  s("x11", "s6", 1, "روبوت يرقص", "submitted"),
  s("x12", "s4", 3, "النجمة الهاربة", "reviewed", { description: "نجمة تهرب من اللاعب كلما اقترب.", mentor_feedback: "فكرة ذكية للشرط!", reviewed_by: "u-m1", reviewed_at: iso(9) }),
  s("x13", "s2", 4, "صياد الفقاعات", "reviewed", { mentor_feedback: "تحسّن واضح يا يوسف.", reviewed_by: "u-m1", reviewed_at: iso(5), created_at: iso(6), updated_at: iso(5) }),
  s("x14", "s5", 3, "حديقة الأرقام", "reviewed", { mentor_feedback: "أحسنتِ يا جنى.", reviewed_by: "u-m2", reviewed_at: iso(9) }),
  s("x15", "s6", 4, "المتاهة", "reviewed", { mentor_feedback: "متاهة ممتعة!", reviewed_by: "u-m2", reviewed_at: iso(3), created_at: iso(5), updated_at: iso(3) }),
];

const a = (id: string, student_name: string, grade: 8 | 9, area: string, guardian_name: string, guardian_phone: string, status: Application["status"], days: number, extra: Partial<Application> = {}): Application => ({
  id,
  student_name,
  grade,
  area,
  guardian_name,
  guardian_phone,
  has_phone_at_home: true,
  notes: null,
  guardian_consent: true,
  status,
  student_id: null,
  handled_by: null,
  created_at: iso(days, 9 + (days % 8)),
  ...extra,
});

export const mockApplications: Application[] = [
  a("a1", "رنا الأسطل", 8, "خان يونس", "محمود الأسطل", "0599123456", "new", 0, { notes: "تحب الرسم وتستخدم جوال والدتها." }),
  a("a2", "كريم أبو شمالة", 9, "رفح", "سمير أبو شمالة", "0597654321", "new", 0),
  a("a3", "هالة البطش", 8, "غزة", "منى البطش", "0592345678", "new", 1, { has_phone_at_home: false }),
  a("a4", "عمر الفرا", 9, "خان يونس", "خالد الفرا", "0598765432", "contacted", 2),
  a("a5", "ميار حمد", 8, "دير البلح", "أحمد حمد", "0593456789", "contacted", 3),
  a("a6", "زيد العطار", 9, "بيت حانون", "يوسف العطار", "0594567890", "waitlisted", 5),
  a("a7", "سارة أحمد", 8, "خان يونس", "أحمد سالم", "0595678901", "accepted", 20, { student_id: "s1" }),
  a("a8", "يوسف خليل", 9, "خان يونس", "خليل يوسف", "0596789012", "accepted", 20, { student_id: "s2" }),
  a("a10", "ليان منصور", 8, "خان يونس", "رامي منصور", "0592223334", "accepted", 21, { student_id: "s3" }),
  a("a11", "محمد أبو عودة", 9, "خان يونس", "إيمان أبو عودة", "0593334445", "accepted", 21, { student_id: "s4" }),
  a("a12", "جنى حمدان", 8, "رفح", "وليد حمدان", "0594445556", "accepted", 21, { student_id: "s5" }),
  a("a13", "آدم شبير", 9, "رفح", "هبة شبير", "0595556667", "accepted", 21, { student_id: "s6" }),
  a("a14", "تالا النجار", 8, "دير البلح", "سامر النجار", "0596667778", "accepted", 21, { student_id: "s7" }),
  a("a9", "نور قديح", 8, "خان يونس", "سهى قديح", "0591112223", "rejected", 18, { notes: "خارج الفئة العمرية." }),
];

export const mockMessages: Message[] = [
  { id: "m1", kind: "partner", name: "جمعية الياسر", email: "info@alyasser.ps", phone: null, organization: "جمعية الياسر", role_interest: "مؤسسة أو شريك", body: "نود أن نتبنّى الدفعة الأولى ونوفّر مكان اللقاءات الأسبوعية.", is_read: false, created_at: iso(0, 11) },
  { id: "m2", kind: "join", name: "أسيل ماضي", email: null, phone: "0599887766", organization: null, role_interest: "متطوّع أو مدرّب", body: "طالبة هندسة حاسوب، أحب أكون مرشدة لمجموعة في رفح.", is_read: false, created_at: iso(1, 15) },
  { id: "m3", kind: "contact", name: "أم يوسف", email: null, phone: "0592221110", organization: null, role_interest: "طالب أو ولي أمر", body: "ابني في الصف السابع، هل يقدر يسجّل في الدفعة الجاية؟", is_read: false, created_at: iso(2, 19) },
  { id: "m4", kind: "contact", name: "أحمد سالم", email: "ahmad@example.com", phone: null, organization: null, role_interest: "طالب أو ولي أمر", body: "شكرًا لكم، سارة صارت تحكي عن البرمجة كل يوم!", is_read: true, created_at: iso(6, 13) },
];

// ---------- لوحة عمل الفريق ----------
const day = (d: number) => new Date(Date.UTC(2026, 11, 21 + d)).toISOString().slice(0, 10);
const t = (id: string, extra: Partial<Task>): Task => ({
  id,
  kind: "other",
  status: "todo",
  priority: "normal",
  title: "",
  description: null,
  assignee_id: "u-m1",
  created_by: "u-m1",
  due_date: null,
  position: Number(id.replace(/\D/g, "")),
  group_id: null,
  week_id: null,
  session_date: null,
  present_ids: [],
  covered: null,
  challenges: null,
  next_steps: null,
  photos: [],
  rating: null,
  admin_note: null,
  reviewed_by: null,
  reviewed_at: null,
  created_at: iso(10),
  updated_at: iso(1),
  ...extra,
});

export const mockTasks: Task[] = [
  t("t1", {
    kind: "session_report", status: "done", title: "تقرير جلسة الأسبوع 3 — الشروط", group_id: "g1", week_id: "w3",
    session_date: day(-12), present_ids: ["s1", "s2", "s4"],
    covered: "شرحنا «إذا… وإلا» بلعبة جمع النجوم، وكل طالب أضاف شرطًا للعبته.",
    challenges: "انقطاع الكهرباء آخر نصف ساعة؛ أكملنا على الجوالات.",
    next_steps: "مراجعة سريعة للشروط في بداية الأسبوع القادم.",
    rating: 5, admin_note: "تقرير واضح ومفصّل، شكرًا على التصرّف السريع وقت الانقطاع.", reviewed_by: "u-admin", reviewed_at: iso(11),
  }),
  t("t2", {
    kind: "session_report", status: "in_review", title: "تقرير جلسة الأسبوع 4 — المتغيّرات", group_id: "g1", week_id: "w4",
    session_date: day(-5), present_ids: ["s1", "s2", "s4"],
    covered: "بنينا عدّاد النقاط والوقت، وجرّب كل طالب تغيير القيم.",
    challenges: "ليان غابت للمرة الثانية — تواصلت مع أهلها.",
    next_steps: "جلسة قصيرة لليان لتعويض ما فاتها.",
  }),
  t("t3", { kind: "follow_up", status: "in_progress", priority: "high", title: "متابعة غياب ليان منصور", description: "الاتصال بولي الأمر وترتيب جلسة تعويض.", due_date: day(1) }),
  t("t4", { kind: "prep", status: "todo", title: "تحضير مادة الأسبوع 5 — الدوال", week_id: "w5", due_date: day(3), created_by: "u-admin" }),
  t("t5", { kind: "prep", status: "todo", priority: "low", title: "تجهيز أمثلة إضافية للتكرار", due_date: day(-1) }),
  t("t6", {
    assignee_id: "u-m2", created_by: "u-m2", kind: "session_report", status: "in_review", title: "تقرير جلسة الأسبوع 4 — رفح", group_id: "g2", week_id: "w4",
    session_date: day(-4), present_ids: ["s5", "s6"],
    covered: "المتغيّرات من خلال لعبة سباق بسيطة.", challenges: "الإنترنت ضعيف في المكان.", next_steps: "تحميل الأدوات مسبقًا على الأجهزة.",
  }),
  t("t7", { assignee_id: "u-m2", created_by: "u-admin", kind: "prep", status: "in_progress", priority: "high", title: "تحميل Scratch على أجهزة مركز رفح", due_date: day(2) }),
  // تقارير الأسابيع الأولى (معتمدة) — مصدر الحضور والإنذار المبكر
  t("t9", { kind: "session_report", status: "done", title: "تقرير جلسة الأسبوع 1 — التسلسل", group_id: "g1", week_id: "w1", session_date: day(-26), present_ids: ["s1", "s2", "s3", "s4"], covered: "تعارف وأول لعبة.", rating: 4, reviewed_by: "u-admin", reviewed_at: iso(25) }),
  t("t10", { kind: "session_report", status: "done", title: "تقرير جلسة الأسبوع 2 — التكرار", group_id: "g1", week_id: "w2", session_date: day(-19), present_ids: ["s1", "s2", "s3"], covered: "التكرار بلعبة المطر.", rating: 5, reviewed_by: "u-admin", reviewed_at: iso(18) }),
  t("t11", { assignee_id: "u-m2", created_by: "u-m2", kind: "session_report", status: "done", title: "تقرير جلسة الأسبوع 1 — رفح", group_id: "g2", week_id: "w1", session_date: day(-25), present_ids: ["s5", "s6", "s7"], rating: 4, reviewed_by: "u-admin", reviewed_at: iso(24) }),
  t("t12", { assignee_id: "u-m2", created_by: "u-m2", kind: "session_report", status: "done", title: "تقرير جلسة الأسبوع 3 — رفح", group_id: "g2", week_id: "w3", session_date: day(-11), present_ids: ["s5", "s6"], challenges: "تالا غابت بسبب السفر.", rating: 4, reviewed_by: "u-admin", reviewed_at: iso(10) }),
  t("t8", { assignee_id: "u-m2", created_by: "u-m2", kind: "other", status: "done", title: "تجهيز قائمة الطلاب وأرقام الأهالي", rating: 4, admin_note: "ممتاز", reviewed_by: "u-admin", reviewed_at: iso(20) }),
];

const c = (id: string, task_id: string, author_id: string, body: string, ago: number, system = false): TaskComment => ({
  id, task_id, author_id, body, system, created_at: iso(ago, 12),
});
export const mockTaskComments: TaskComment[] = [
  c("c1", "t1", "u-m1", "أنشأ المهمة", 12, true),
  c("c2", "t1", "u-m1", "نقل المهمة إلى «بانتظار المراجعة»", 12, true),
  c("c3", "t1", "u-admin", "نقل المهمة إلى «مكتمل»", 11, true),
  c("c4", "t1", "u-admin", "قيّم المهمة 5 من 5", 11, true),
  c("c5", "t2", "u-m1", "أنشأ المهمة", 5, true),
  c("c6", "t2", "u-m1", "أرفقت صور الجلسة بعد ما تحسّن النت 🙏", 5),
  c("c7", "t2", "u-m1", "نقل المهمة إلى «بانتظار المراجعة»", 4, true),
  c("c8", "t3", "u-admin", "إذا ما رد الأهل اليوم، جرّب بكرة الصبح.", 2),
];

export const mockCertificates: Certificate[] = [
  { id: "cert1", code: "QB7F3A91C2", student_id: "s1", program: "البرنامج الأول: أساسيات البرمجة وصناعة الألعاب", weeks_done: 3, issued_by: "u-admin", issued_at: iso(1), revoked: false },
];
