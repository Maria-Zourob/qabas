// يشغّله Vercel Cron كل خميس (vercel.json) ويرسل «ملخص الأسبوع» لإيميل الفريق.
// Vercel يرسل CRON_SECRET تلقائيًا في الهيدر — أي طلب بدونه يُرفض.
import { sendEmail } from "@/lib/forms/email";
import { getInsightInput, LIVE } from "@/lib/platform/data";
import { digestEmail } from "@/lib/platform/digest-email";
import { weekDigest } from "@/lib/platform/insights";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!LIVE) return Response.json({ ok: true, skipped: "المنصة بالوضع التجريبي" });
  try {
    const d = weekDigest(await getInsightInput("system"));
    const sent = await sendEmail(digestEmail(d));
    return Response.json({ ok: true, sent, sessions: d.sessions, atRisk: d.atRisk.length });
  } catch (e) {
    console.error("[weekly-digest]", e);
    return Response.json({ ok: false, error: "failed" }, { status: 500 });
  }
}
