// إرسال الإيميل عبر Resend — يحتاج دومين موثّق في لوحة Resend
export async function sendEmail(opts: { subject: string; html: string; replyTo?: string }) {
  const key = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("QABAS_INBOX_EMAIL");
  const from = Deno.env.get("QABAS_FROM_EMAIL");
  if (!key || !to || !from) {
    console.warn("Resend env vars missing — email skipped");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `منصة قبس <${from}>`,
      to: [to],
      subject: opts.subject,
      html: opts.html,
      reply_to: opts.replyTo,
    }),
  });
  if (!res.ok) console.error("Resend error", res.status, await res.text());
}

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** قالب بسيط بهوية قبس: جدول حقول، من اليمين لليسار */
export function emailTemplate(title: string, fields: Record<string, unknown>) {
  const rows = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;color:#4F4562;white-space:nowrap;vertical-align:top">${esc(k)}</td>` +
        `<td style="padding:8px 12px;color:#2A1E3A">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html dir="rtl" lang="ar"><body style="margin:0;background:#FAF5ED;font-family:Tahoma,Arial,sans-serif">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #eee">
    <div style="background:#4B2E83;color:#fff;padding:18px 20px;font-size:18px">${esc(title)}</div>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
    <div style="padding:14px 20px;color:#4F4562;font-size:12px;border-top:1px solid #eee">وصلت من موقع قبس · ردّي من لوحة الإدارة</div>
  </div></body></html>`;
}
