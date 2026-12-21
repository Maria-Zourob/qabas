// بيانات تجريبية للمنصة — تُستبدل تلقائيًا ببيانات Supabase لما تُضاف المفاتيح (انظري lib/platform/data.ts)
import type { Application, Group, Message, Profile, Submission, Week } from "@qabas/shared";

const iso = (daysAgo: number, h = 10) => new Date(Date.UTC(2026, 11, 21 - daysAgo, h, 15)).toISOString();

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
  p("s5", "جنى حمدان", "jana", { group_id: "g2", area: "رفح" }),
  p("s6", "آدم شبير", "adam", { group_id: "g2", area: "رفح", grade: 9 }),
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
  a("a9", "نور قديح", 8, "خان يونس", "سهى قديح", "0591112223", "rejected", 18, { notes: "خارج الفئة العمرية." }),
];

export const mockMessages: Message[] = [
  { id: "m1", kind: "partner", name: "جمعية الياسر", email: "info@alyasser.ps", phone: null, organization: "جمعية الياسر", role_interest: "مؤسسة أو شريك", body: "نود أن نتبنّى الدفعة الأولى ونوفّر مكان اللقاءات الأسبوعية.", is_read: false, created_at: iso(0, 11) },
  { id: "m2", kind: "join", name: "أسيل ماضي", email: null, phone: "0599887766", organization: null, role_interest: "متطوّع أو مدرّب", body: "طالبة هندسة حاسوب، أحب أكون مرشدة لمجموعة في رفح.", is_read: false, created_at: iso(1, 15) },
  { id: "m3", kind: "contact", name: "أم يوسف", email: null, phone: "0592221110", organization: null, role_interest: "طالب أو ولي أمر", body: "ابني في الصف السابع، هل يقدر يسجّل في الدفعة الجاية؟", is_read: false, created_at: iso(2, 19) },
  { id: "m4", kind: "contact", name: "أحمد سالم", email: "ahmad@example.com", phone: null, organization: null, role_interest: "طالب أو ولي أمر", body: "شكرًا لكم، سارة صارت تحكي عن البرمجة كل يوم!", is_read: true, created_at: iso(6, 13) },
];
