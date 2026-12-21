// قالب الإيميل الذي يصل للفريق + الإرسال عبر Resend
const esc = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

export function emailTemplate(title: string, fields: Record<string, unknown>) {
  const rows = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 14px;color:#4F4562;white-space:nowrap;vertical-align:top">${esc(k)}</td>` +
        `<td style="padding:10px 14px;color:#2A1E3A">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html dir="rtl" lang="ar"><body style="margin:0;background:#FAF5ED;font-family:Tahoma,Arial,sans-serif">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #EDE5DA">
    <div style="background:#4B2E83;color:#fff;padding:18px 22px;font-size:18px">${esc(title)}</div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
    <div style="padding:14px 22px;color:#6A5A8C;font-size:12px;border-top:1px solid #EDE5DA">وصلت من موقع قبس</div>
  </div></body></html>`;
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
