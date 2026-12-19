// استقبال النماذج الأربعة: تحقق → حفظ في القاعدة → إيميل للفريق
import { createClient } from "@supabase/supabase-js";
import { corsHeaders, json } from "../_shared/cors.ts";
import { emailTemplate, sendEmail } from "../_shared/email.ts";
import { formSubmissionSchema } from "../_shared/schemas.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const parsed = formSubmissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid", issues: parsed.error.flatten() }, 400);
  const { type, data } = parsed.data;

  // البوتات تعبّي الحقل المخفي — نرد بنجاح ولا نحفظ شيئًا
  if ("website" in data && data.website) return json({ ok: true });

  if (type === "interest") {
    const { error } = await admin.from("applications").insert({
      student_name: data.studentName,
      grade: data.grade,
      area: data.area,
      guardian_name: data.guardianName,
      guardian_phone: data.guardianPhone,
      has_phone_at_home: data.hasPhoneAtHome,
      notes: data.notes || null,
      guardian_consent: data.guardianConsent,
    });
    if (error) return json({ error: "db" }, 500);
    await sendEmail({
      subject: `طلب تسجيل جديد: ${data.studentName}`,
      html: emailTemplate("طلب تسجيل اهتمام جديد", {
        "اسم الطالب": data.studentName,
        "الصف": data.grade,
        "المنطقة": data.area,
        "ولي الأمر": data.guardianName,
        "جوال ولي الأمر": data.guardianPhone,
        "جوال في البيت": data.hasPhoneAtHome ? "نعم" : "لا",
        "ملاحظات": data.notes,
      }),
    });
    return json({ ok: true });
  }

  const kindTitle = { contact: "رسالة تواصل", join: "طلب انضمام للفريق", partner: "طلب شراكة" }[type];
  const row = {
    kind: type,
    name: data.name,
    email: ("email" in data && data.email) || null,
    phone: ("phone" in data && data.phone) || null,
    organization: type === "partner" ? data.organization : null,
    role_interest: type === "join" ? data.roleInterest : type === "contact" ? data.senderType ?? null : null,
    body: data.body,
  };
  const { error } = await admin.from("messages").insert(row);
  if (error) return json({ error: "db" }, 500);

  await sendEmail({
    subject: `${kindTitle}: ${data.name}`,
    replyTo: row.email ?? undefined,
    html: emailTemplate(kindTitle, {
      "الاسم": row.name,
      "الجهة": row.organization,
      "الصفة / الدور": row.role_interest,
      "الإيميل": row.email,
      "الجوال": row.phone,
      "الرسالة": row.body,
    }),
  });
  return json({ ok: true });
});
