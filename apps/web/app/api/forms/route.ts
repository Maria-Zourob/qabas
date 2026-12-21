// استقبال كل نماذج الموقع: «سجّل اهتمامك» و«تواصل معنا» (عامة / انضمام / شراكة)
//
// الخطوات: تحقق من المدخلات ← حماية من البوتات والإزعاج ← حفظ في Supabase ← إيميل للفريق.
// إذا لم تُضبط المفاتيح بعد (Supabase / Resend) يعمل بـ «الوضع التجريبي»:
// يقبل الطلب ويطبعه في سجلّ السيرفر (Vercel → Logs) حتى نتأكد أن كل شيء يصل.
//
// هذا الرابط نفسه (/api/forms) سيستخدمه تطبيق الجوال لاحقًا.
import { formSubmissionSchema, type SenderType } from "@qabas/shared";
import { NextResponse } from "next/server";
import { emailTemplate, sendEmail, waHref } from "@/lib/forms/email";
import { allow } from "@/lib/forms/rate-limit";
import { insertRow } from "@/lib/forms/store";

export const runtime = "nodejs";

const WHO: Record<SenderType, { kind: "contact" | "join" | "partner"; label: string; title: string }> = {
  parent: { kind: "contact", label: "طالب أو ولي أمر", title: "رسالة من طالب أو ولي أمر" },
  partner: { kind: "partner", label: "مؤسسة أو شريك", title: "طلب شراكة" },
  volunteer: { kind: "join", label: "متطوّع أو مدرّب", title: "طلب انضمام للفريق" },
  other: { kind: "contact", label: "غير ذلك", title: "رسالة تواصل" },
};

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!allow(ip)) {
    return NextResponse.json({ ok: false, error: "أرسلت عدة طلبات خلال وقت قصير، جرّب بعد قليل." }, { status: 429 });
  }

  const parsed = formSubmissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "تأكد من الحقول المطلوبة.",
        // { اسم الحقل: [رسالة الخطأ] } — نفس شكل أخطاء التحقق في المتصفح
        fields: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[1] ?? i.path[0]), [i.message]])),
      },
      { status: 400 },
    );
  }
  const { type, data } = parsed.data;

  // الحقل المخفي: البوتات تعبّيه، فنتظاهر بالنجاح ولا نحفظ شيئًا
  if (data.website) return NextResponse.json({ ok: true });

  try {
    let saved = false;
    let mailed = false;

    if (type === "interest") {
      saved = await insertRow("applications", {
        student_name: data.studentName,
        grade: data.grade,
        area: data.area,
        guardian_name: data.guardianName,
        guardian_phone: data.guardianPhone,
        has_phone_at_home: data.hasPhoneAtHome,
        notes: data.notes || null,
        guardian_consent: data.guardianConsent,
      });
      mailed = await sendEmail({
        subject: `طلب تسجيل جديد: ${data.studentName}`,
        html: emailTemplate("طلب تسجيل اهتمام بالبرنامج الأول", {
          "اسم الطالب": data.studentName,
          الصف: data.grade,
          المنطقة: data.area,
          "ولي الأمر": data.guardianName,
          "جوال ولي الأمر": data.guardianPhone,
          "جوال في البيت": data.hasPhoneAtHome ? "نعم" : "لا",
          ملاحظات: data.notes,
        }, [
          { label: "واتساب ولي الأمر", href: waHref(data.guardianPhone, `مرحبًا ${data.guardianName}، معك فريق قبس بخصوص تسجيل ${data.studentName} 🌟`), primary: true },
        ]),
      });
    } else {
      const who = WHO[data.who];
      const isEmail = data.reach.includes("@");
      saved = await insertRow("messages", {
        kind: who.kind,
        name: data.name,
        email: isEmail ? data.reach : null,
        phone: isEmail ? null : data.reach.replace(/[\s-]/g, ""),
        role_interest: who.label,
        body: data.body,
      });
      mailed = await sendEmail({
        subject: `${who.title}: ${data.name}`,
        replyTo: isEmail ? data.reach : undefined,
        html: emailTemplate(who.title, {
          الاسم: data.name,
          الصفة: who.label,
          [isEmail ? "الإيميل" : "واتساب"]: data.reach,
          الرسالة: data.body,
        }, [
          isEmail
            ? { label: "رد بالإيميل", href: `mailto:${data.reach}?subject=${encodeURIComponent("ردّ من فريق قبس")}`, primary: true }
            : { label: "رد على واتساب", href: waHref(data.reach, `مرحبًا ${data.name}، معك فريق قبس 🌟`), primary: true },
        ]),
      });
    }

    if (!saved && !mailed) {
      // الوضع التجريبي: لا Supabase ولا Resend بعد
      console.info("[forms] dev mode — received:", JSON.stringify({ type, data }));
    }
    return NextResponse.json({ ok: true, mode: saved || mailed ? "live" : "dev" });
  } catch (err) {
    console.error("[forms] delivery failed", err);
    return NextResponse.json(
      { ok: false, error: "صار خطأ عندنا في الإرسال، جرّب مرة ثانية أو راسلنا على واتساب." },
      { status: 500 },
    );
  }
}
