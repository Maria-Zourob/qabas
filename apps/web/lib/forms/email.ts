// قالب الإيميل الذي يصل للفريق + الإرسال عبر Resend
const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

type Action = { label: string; href: string; primary?: boolean };

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://qabas-seven.vercel.app").replace(/\/$/, "");

/** رقم فلسطيني محلي ← رابط واتساب دولي */
export function waHref(phone: string, text?: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "970" + d.slice(1);
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/**
 * إيميل الإشعار بتصميم قبس: شريط بنفسجي بكلمة «قبس»، جدول الحقول، وأزرار للرد السريع.
 * مكتوب بجداول وأنماط داخلية لأن برامج الإيميل (Gmail وغيرها) لا تقرأ CSS حديثًا.
 */
export function emailTemplate(title: string, fields: Record<string, unknown>, actions: Action[] = []) {
  const rows = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(
      ([k, v], i) =>
        `<tr style="background:${i % 2 ? "#FFFFFF" : "#FCF9F4"}">` +
        `<td style="padding:12px 18px;color:#6A5A8C;font-size:13px;white-space:nowrap;vertical-align:top;width:1%">${esc(k)}</td>` +
        `<td style="padding:12px 18px;color:#241A35;font-size:15px;line-height:1.7">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  const when = new Date().toLocaleString("ar-EG-u-nu-latn", {
    timeZone: "Asia/Gaza",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });
  const buttons = [...actions, { label: "لوحة الإدارة", href: `${SITE}/admin` }]
    .map(
      (a) =>
        `<a href="${esc(a.href)}" style="display:inline-block;margin:4px;padding:11px 20px;border-radius:999px;text-decoration:none;font-weight:bold;font-size:14px;` +
        (a.primary ? "background:#F9B562;color:#1E1138" : "background:#F1EADF;color:#4B2E83") +
        `">${esc(a.label)}</a>`,
    )
    .join("");
  return `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#F3ECE1;font-family:Tahoma,'Segoe UI',Arial,sans-serif">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(title)} — ${esc(Object.values(fields)[0])}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3ECE1;padding:28px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E7DDCE">
      <tr><td style="background:#4B2E83;padding:22px 24px">
        <table role="presentation" width="100%"><tr>
          <td style="color:#FFFFFF;font-size:26px;font-weight:bold;font-family:Georgia,serif">قبس</td>
          <td align="left" style="color:#D9CDEE;font-size:12px">${esc(when)}</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:4px;background:#F9B562;line-height:4px;font-size:0">&nbsp;</td></tr>
      <tr><td style="padding:22px 24px 6px;color:#241A35;font-size:19px;font-weight:bold">${esc(title)}</td></tr>
      <tr><td style="padding:8px 10px 6px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-radius:12px;overflow:hidden">${rows}</table>
      </td></tr>
      <tr><td align="center" style="padding:18px 16px 24px">${buttons}</td></tr>
      <tr><td style="padding:14px 24px;color:#8C80A3;font-size:12px;border-top:1px solid #EFE7DA">وصلت من نماذج موقع قبس · غزة</td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

/** يرجع true إذا أُرسل، و false إذا لم تُضبط مفاتيح Resend بعد */
export async function sendEmail(opts: { subject: string; html: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.QABAS_INBOX_EMAIL;
  const from = process.env.QABAS_FROM_EMAIL ?? "onboarding@resend.dev";
  if (!key || !to) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `موقع قبس <${from}>`,
      to: [to],
      subject: opts.subject,
      html: opts.html,
      reply_to: opts.replyTo,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}
