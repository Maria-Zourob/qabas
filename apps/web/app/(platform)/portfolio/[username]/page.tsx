import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPortfolio, getPortfolioViewer } from "@/lib/platform/data";
import { FlipBook } from "./flip-book";
import "./book.css";
import "./flip-book.css";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPortfolio((await params).username);
  if (!p) return { title: "ملف إنجاز" };
  const description = `${p.items.length ? `${p.items.length} ألعاب بناها ${p.first_name}` : `رحلة ${p.first_name}`} في البرنامج الأول من قبس — افتح الكتاب وجرّبها.`;
  // يُشارك برابطه (مع صورة المعاينة)، لكن لا يُفهرس في محركات البحث — خصوصية الأطفال
  return { title: `ملف إنجاز ${p.first_name}`, description, robots: { index: false, follow: false }, openGraph: { title: `ملف إنجاز ${p.first_name} · قبس`, description } };
}

const ar = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }) : "";

export default async function PortfolioPage({ params }: Props) {
  const username = (await params).username;
  const [p, viewer] = await Promise.all([getPortfolio(username), getPortfolioViewer(username)]);
  if (!p) notFound();

  return (
    <>
      {/* على الشاشة: كتاب يتقلّب */}
      <FlipBook p={p} backHref={viewer.backHref} shareable={viewer.isPublic} />

      {/* للطباعة / PDF فقط: نفس المحتوى صفحات A4 مرتبة */}
    <div className="book-wrap print-only" dir="rtl">

      <article className="book">
        {/* الغلاف */}
        <section className="book-page cover">
          <span className="pattern cover-pattern" aria-hidden="true" />
          <img className="cover-logo" src="/brand/logo-on-purple.svg" alt="قبس" />
          <div className="cover-body">
            <span className="cover-kicker">ملف إنجاز</span>
            <h1>{p.full_name ?? p.first_name}</h1>
            <p>
              البرنامج الأول من قبس{p.grade ? ` · الصف ${p.grade === 8 ? "الثامن" : "التاسع"}` : ""}
              {p.group ? ` · ${p.group}` : ""}
            </p>
          </div>
          <div className="cover-flames" aria-label={`${p.items.length} شعلات`}>
            {p.items.map((i) => (
              <img key={i.week_number} src="/brand/flame.svg" alt="" />
            ))}
          </div>
        </section>

        {/* عنّي */}
        <section className="book-page">
          <span className="book-num">1</span>
          <h2>عنّي</h2>
          <p className="book-lead">{p.bio ?? `أنا ${p.first_name}، وهذه رحلتي في تعلّم البرمجة مع قبس.`}</p>
          <ol className="book-toc">
            {p.items.map((i) => (
              <li key={i.week_number}>
                <span>الأسبوع {i.week_number}</span>
                <b>{i.title}</b>
                <i />
                <span className="book-muted">{i.week_title}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* صفحة لكل أسبوع */}
        {p.items.map((i, idx) => (
          <section key={i.week_number} className="book-page">
            <span className="book-num">{idx + 2}</span>
            <span className="book-kicker">
              الأسبوع {i.week_number} · {i.week_title}
            </span>
            <h2>{i.title}</h2>
            <div className="book-shot">
              {i.cover_path ? <img src={i.cover_path} alt="" /> : <img src="/brand/flame.svg" alt="" className="ph" />}
            </div>
            {i.description && <p className="book-lead">{i.description}</p>}
            {i.mentor_feedback && (
              <blockquote>
                <span>كلمة المدرب</span>
                {i.mentor_feedback}
              </blockquote>
            )}
            <footer>
              {i.game_url ? (
                <a href={i.game_url} target="_blank" rel="noreferrer">
                  جرّب اللعبة ↗
                </a>
              ) : (
                <span />
              )}
              <span className="book-muted">{ar(i.reviewed_at)}</span>
            </footer>
          </section>
        ))}

        {!p.items.length && (
          <section className="book-page">
            <h2>الصفحات قادمة</h2>
            <p className="book-lead">كل مهمة يراجعها المدرب تصبح صفحة جديدة في هذا الكتاب.</p>
          </section>
        )}

        {/* الخاتمة */}
        <section className="book-page end">
          <img src="/brand/flame.svg" alt="" style={{ width: 44 }} />
          <p>كل لعبة بنيتها تُضيء الطريق لمن بعدك.</p>
          <span className="book-muted">قبس · غزة</span>
        </section>
      </article>
    </div>
    </>
  );
}
