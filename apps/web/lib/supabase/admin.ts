// Supabase بصلاحيات كاملة (service role) — للسيرفر فقط، ولعمليات محددة:
// إنشاء حسابات الطلاب، وروابط الصور الموقّعة بعد التحقق من الصلاحية.
// ممنوع استيراد هذا الملف من أي ملف فيه "use client".
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY غير موجود في متغيرات البيئة");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** روابط عرض مؤقتة لصور من bucket خاص (ساعة) */
export async function signPaths(bucket: "avatars" | "submissions" | "reports", paths: (string | null | undefined)[]) {
  const list = [...new Set(paths.filter((p): p is string => !!p))];
  const out = new Map<string, string>();
  if (!list.length) return out;
  const { data } = await createAdminClient().storage.from(bucket).createSignedUrls(list, 3600);
  data?.forEach((d) => d.path && d.signedUrl && out.set(d.path, d.signedUrl));
  return out;
}
