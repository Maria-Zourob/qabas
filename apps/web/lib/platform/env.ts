// مفتاح تشغيل المنصة الحقيقية.
// المنصة تبقى على البيانات التجريبية حتى تجتمع ثلاثة أشياء:
//   NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY + NEXT_PUBLIC_PLATFORM_LIVE=1
// (فصلنا المفتاح الثالث حتى تشتغل النماذج أولًا، وبعدها نشغّل المنصة بقرار واضح — SETUP.md خطوة 7)
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const INTERNAL_EMAIL_DOMAIN = process.env.NEXT_PUBLIC_INTERNAL_EMAIL_DOMAIN || "students.qabas.ps";

export const LIVE = process.env.NEXT_PUBLIC_PLATFORM_LIVE === "1" && !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
export const DEMO = !LIVE;
