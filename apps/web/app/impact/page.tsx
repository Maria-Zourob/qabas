import "./impact.css";
import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { CERTIFICATE_MIN_WEEKS } from "@qabas/shared";
import { PHOTOS } from "@/content/photos";
import { PhotoSlot } from "@/components/photo-slot";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DEMO, getInsightInput } from "@/lib/platform/data";
import { impactStats, type ImpactStats } from "@/lib/platform/insights";
import { PrintButton } from "./print-button";

// تقرير الأثر للعامة والمانحين: أرقام حيّة من المنصة (مجاميع فقط، بدون أي بيانات شخصية)
// يتحدّث كل ساعة، ويُطبع كـ PDF شهري من زر «تنزيل التقرير».
// الصفحة تُبنى وقت الطلب (المفتاح السري غير متاح وقت البناء على Vercel)، والأرقام مخزّنة ساعة.
export const dynamic = "force-dynamic";

const cachedStats = unstable_cache(async () => impactStats(await getInsightInput("system")), ["impact-stats"], { revalidate: 3600 });

export const metadata: Metadata = {
  title: "أثرنا بالأرقام",
  description: "أثر قبس بالأرقام: طلاب، جلسات وجاهية، نسبة حضور، وألعاب بناها طلابنا في غزة — أرقام تتحدّث تلقائيًا من منصتنا.",
  openGraph: { title: "أثرنا بالأرقام | قبس", description: "أرقام حيّة من منصة قبس: طلاب، جلسات، حضور، وألعاب من صنع طلابنا في غزة." },
  // الأرقام التجريبية لا تُفهرس في محركات البحث
  robots: DEMO ? { index: false, follow: false } : undefined,
};

async function load(): Promise<ImpactStats | null> {
  try {
    return DEMO ? impactStats(await getInsightInput("system")) : await cachedStats();
  } catch (e) {
    console.error("[impact]", e);
    return null;
  }
}

const PHOTO_IDS = ["home-2", "method-3", "first-1", "method-2"];

export default async function ImpactPage() {
  const s = await load();
  const month = new Date().toLocaleDateString("ar-EG-u-nu-latn", { month: "long", year: "numeric" });
  const big = s
    ? [
        { n: s.students, l: "طالب وطالبة", sub: `${s.grades[8]} من الصف الثامن · ${s.grades[9]} من التاسع` },
        { n: s.sessions, l: "جلسة وجاهية", sub: `في ${s.groups} مجموعات مع ${s.trainers} مدربين` },
        { n: `${s.attendanceRate}%`, l: "نسبة الحضور", sub: "رغم الظروف والتنقّل" },
        { n: s.games, l: "لعبة بناها الطلاب", sub: `${s.reviewedGames} منها راجعها المدربون` },
        { n: s.weeksDelivered, l: "أسبوع تعليمي", sub: "محتوى وتحدٍّ جديد كل أسبوع" },
        { n: s.certificates, l: "شهادة صادرة", sub: "قابلة للتحقق برمز QR" },
      ]
    : [];
  const maxArea = Math.max(1, ...(s?.areas.map((a) => a.count) ?? [1]));

  return (
    <div className="page page-impact" dir="rtl">
      <SiteHeader current="partners" />
      <main>
        <section className="im-hero">
          <p className="im-live">
            <span aria-hidden="true" /> أرقام حيّة من منصة قبس
          </p>
          <h1>أثرنا بالأرقام</h1>
          <p className="im-lead">كل رقم هنا يأتي مباشرة من حضور الجلسات وتسليمات الطلاب على منصتنا — لا أرقام مكتوبة باليد.</p>
          <p className="im-print-date">تقرير شهر {month}</p>
          {DEMO && <p className="im-demo" role="note">أرقام توضيحية — تظهر الأرقام الحقيقية تلقائيًا بعد تفعيل المنصة.</p>}
        </section>

        {!s ? (
          <p className="im-empty">الأرقام غير متاحة الآن، جرّب بعد قليل.</p>
        ) : (
          <>
            <section className="im-grid" aria-label="الأرقام الرئيسية">
              {big.map((b) => (
                <div key={b.l} className="im-num">
                  <b>{b.n}</b>
                  <span>{b.l}</span>
                  <small>{b.sub}</small>
                </div>
              ))}
            </section>

            <section className="im-two">
              <div className="im-card">
                <h2>من أين طلابنا</h2>
                <ul className="im-areas">
                  {s.areas.map((a) => (
                    <li key={a.name}>
                      <span>{a.name}</span>
                      <i aria-hidden="true">
                        <em style={{ width: `${(a.count / maxArea) * 100}%` }} />
                      </i>
                      <b>{a.count}</b>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="im-card im-flame">
                <h2>كل أسبوع شعلة</h2>
                <p>
                  الطالب يبني لعبة كل أسبوع على جواله، يراجعها المدرب، فيضيء شعلة في ملف إنجازه. بعد {CERTIFICATE_MIN_WEEKS} شعلات يحصل على شهادة قابلة للتحقق.
                </p>
                <Link href="/programs/first" className="im-link">كيف يعمل البرنامج ←</Link>
              </div>
            </section>

            {s.showcase.length > 0 && (
              <section className="im-card im-games">
                <h2>من ألعاب طلابنا</h2>
                <p className="im-muted">
                  من ملفات إنجاز نشرها الطلاب بموافقة أهاليهم — بالاسم الأول فقط. <Link href="/games" className="im-more">كل الألعاب ←</Link>
                </p>
                <div className="im-game-grid">
                  {s.showcase.map((g, i) => (
                    <Link key={i} href={`/portfolio/${g.username}`} className="im-game">
                      <span className="im-game-ic" aria-hidden="true">🎮</span>
                      <b>{g.title}</b>
                      <small>من صنع {g.firstName}</small>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="im-photos" aria-label="من جلساتنا">
              {PHOTO_IDS.map((id) => (
                <PhotoSlot key={id} id={id} label={PHOTOS[id]?.label ?? ""} style={{ width: "100%", aspectRatio: "4 / 3", borderRadius: 20 }} sizes="(max-width: 767px) 50vw, 25vw" />
              ))}
            </section>
          </>
        )}

        <section className="im-cta">
          <h2>كن جزءًا من الأثر القادم</h2>
          <p>دفعة جديدة تحتاج أجهزة، مساحة، ومدربين. شاركنا في إشعال القبس القادم.</p>
          <div className="im-acts">
            <Link href="/partners" className="im-btn primary">كن شريكًا</Link>
            <PrintButton />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
