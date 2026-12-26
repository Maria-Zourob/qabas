import "./games.css";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { DEMO, getGallery, type GalleryGame } from "@/lib/platform/data";
import { Gallery } from "./gallery";

// معرض ألعاب طلابنا: ألعاب راجعها المدربون، من طلاب وافق أهاليهم على نشر ملفاتهم — بالاسم الأول فقط.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ألعاب من صنع طلابنا",
  description: "ألعاب بناها طلاب قبس في غزة على جوالاتهم، أسبوعًا بعد أسبوع. جرّبها، وشجّعهم بإعجاب.",
  openGraph: { title: "ألعاب من صنع طلابنا | قبس", description: "ألعاب بناها طلاب قبس في غزة — جرّبها وشجّعهم." },
  // يُشارك برابطه، لكن لا يُفهرس (خصوصية الأطفال)
  robots: { index: false, follow: false },
};

const cached = unstable_cache(getGallery, ["games-gallery"], { revalidate: 600 });

async function load(): Promise<GalleryGame[] | null> {
  try {
    return DEMO ? await getGallery() : await cached();
  } catch (e) {
    console.error("[games]", e);
    return null;
  }
}

export default async function GamesPage() {
  const games = await load();
  const makers = new Set(games?.map((g) => g.username)).size;

  return (
    <div className="page page-games" dir="rtl">
      <SiteHeader current="programs" />
      <main>
        <section className="gm-hero">
          <span className="gm-kicker">🎮 معرض قبس</span>
          <h1>ألعاب من صنع طلابنا</h1>
          <p>
            كل لعبة هنا بناها طالب أو طالبة على الجوال، خطوة بخطوة، وراجعها مدرب قبل ما تنشر. جرّبها، واضغط ❤ لتشجّع صاحبها.
          </p>
          {games && games.length > 0 && (
            <p className="gm-stats">
              <b>{games.length}</b> لعبة · <b>{makers}</b> {makers === 1 ? "صانع ألعاب" : "صنّاع ألعاب"}
            </p>
          )}
          {DEMO && <p className="gm-demo" role="note">ألعاب توضيحية — تظهر ألعاب الطلاب الحقيقية بعد تفعيل المنصة.</p>}
        </section>

        {games === null ? (
          <p className="gm-empty">المعرض غير متاح الآن، جرّب بعد قليل.</p>
        ) : games.length === 0 ? (
          <div className="gm-empty">
            <p>أول الألعاب في الطريق 🔥</p>
            <small>بتظهر هون لما يراجعها المدربون ويوافق الأهل على النشر.</small>
          </div>
        ) : (
          <Gallery games={games} />
        )}

        <section className="gm-cta">
          <h2>بدك ابنك أو بنتك يبني لعبته الأولى؟</h2>
          <div className="gm-acts">
            <Link href="/programs/first" className="gm-btn primary">تعرّف على البرنامج</Link>
            <Link href="/impact" className="gm-btn">أثرنا بالأرقام</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
