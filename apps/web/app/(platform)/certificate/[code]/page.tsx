// الشهادة (عامة): من يمسح رمز QR يصل هنا ويرى أنها صحيحة. تُطبع A4 بالعرض.
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { verifyCertificate } from "@/lib/platform/data";
import { PrintButton } from "./print-button";
import "./certificate.css";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await verifyCertificate((await params).code);
  // الشهادة فيها اسم طفل كامل: تُفتح برابطها فقط، ولا تظهر في محركات البحث
  return { title: c ? `شهادة ${c.full_name.split(" ")[0]} — قبس` : "شهادة", robots: { index: false, follow: false } };
}

const COUNT = ["", "أسبوع واحد", "أسبوعين", "ثلاثة أسابيع", "أربعة أسابيع", "خمسة أسابيع", "ستة أسابيع", "سبعة أسابيع", "ثمانية أسابيع"];

export default async function CertificatePage({ params }: Props) {
  const { code } = await params;
  const c = await verifyCertificate(code);
  if (!c) notFound();

  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const url = `${origin}/certificate/${c.code}`;
  const qr = await QRCode.toString(url, { type: "svg", margin: 0, color: { dark: "#241A35", light: "#0000" } });
  const date = new Date(c.issued_at).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="ct-wrap" dir="rtl">
      <div className="ct-bar no-print">
        <Link href="/" className="ct-link">
          → موقع قبس
        </Link>
        <span className={`ct-verify${c.revoked ? " bad" : ""}`}>
          {c.revoked ? "هذه الشهادة أُلغيت" : "✓ شهادة صحيحة صادرة عن قبس"}
        </span>
        <PrintButton />
      </div>

      <article className={`ct${c.revoked ? " revoked" : ""}`} aria-label={`شهادة إتمام: ${c.full_name}`}>
        <span className="pattern ct-pattern" aria-hidden="true" />
        <span className="ct-frame" aria-hidden="true" />
        <span className="ct-corner tl" aria-hidden="true" />
        <span className="ct-corner br" aria-hidden="true" />

        <header className="ct-head">
          <img src="/brand/logo-mark.svg" alt="قبس" />
          <span>مشروع قبس التعليمي</span>
        </header>

        <div className="ct-body">
          <p className="ct-kicker">شهادة إتمام</p>
          <p className="ct-lead">تُمنح هذه الشهادة إلى</p>
          <h1>{c.full_name}</h1>
          <span className="ct-rule" aria-hidden="true" />
          <p className="ct-text">
            تقديرًا لإتمام <b>{c.program}</b>
            {c.weeks_done > 0 && (
              <>
                ، بعد {COUNT[Math.min(c.weeks_done, 8)] || `${c.weeks_done} أسابيع`} من التعلّم وبناء الألعاب
              </>
            )}
            .
          </p>
          <p className="ct-motto">قبسٌ صغير اليوم، يُضيء الطريق لمن بعده.</p>
        </div>

        <footer className="ct-foot">
          <div className="ct-sign">
            <span className="line" />
            <b>إدارة قبس</b>
            <span>غزة · {date}</span>
          </div>
          <div className="ct-seal" aria-hidden="true">
            <img src="/brand/flame.svg" alt="" />
          </div>
          <div className="ct-qr">
            <span dangerouslySetInnerHTML={{ __html: qr }} />
            <div>
              <b dir="ltr">{c.code}</b>
              <span>امسح الرمز للتحقق</span>
            </div>
          </div>
        </footer>
        {c.revoked && <span className="ct-void">ملغاة</span>}
      </article>
    </div>
  );
}
