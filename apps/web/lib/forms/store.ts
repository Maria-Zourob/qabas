// حفظ الطلبات والرسائل في Supabase (عبر REST مباشرة، بدون مكتبة إضافية)
// يرجع true إذا حُفظ، و false إذا لم تُضبط مفاتيح Supabase بعد
export async function insertRow(table: "applications" | "messages", row: Record<string, unknown>) {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // مفتاح سري: في Vercel فقط، لا يصل للمتصفح أبدًا
  if (!url || !key) return false;

  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: key,
      // المفتاح القديم (service_role) يبدأ بـ eyJ ويُرسل أيضًا كـ Bearer؛ الجديد (sb_secret_) يكفيه apikey
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return true;
}
