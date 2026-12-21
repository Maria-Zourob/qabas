"use client";
// ملف الإنجاز ككتاب يتقلّب (مستوحى من كتاب بورتفوليو ماريا، معكوس للعربية):
//  1. الكتاب مغلق في المنتصف، والغلاف البنفسجي عليه اسم الطالب. اضغط ← ينفتح الغلاف نحو اليمين.
//  2. كل قلبة بعدها ورقة حقيقية تدور حول الكعب (في المنتصف) من اليسار إلى اليمين.
//  3. على الجوال: صفحة واحدة في كل مرة، تنقلب نحو اليمين.
// التحكم: الأسهم في الأسفل، أو الضغط على الصفحة، أو أسهم الكيبورد، أو السحب بالإصبع.
import type { Portfolio } from "@qabas/shared";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Data = Portfolio & { group?: string };
type Face = { key: string; kind: "cover" | "page" | "back"; node: ReactNode };
type Vars = CSSProperties & Record<`--${string}`, string | number>;

const FLIP_MS = 1100;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as Vars;

const arDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }) : "";

/** عنوان تظهر كلماته واحدة وراء الأخرى (كلمة كلمة، حتى لا ينكسر اتصال الحروف العربية) */
function Words({ text, start = 250, step = 110 }: { text: string; start?: number; step?: number }) {
  return (
    <span aria-label={text}>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="fb-rise" aria-hidden="true">
            <span style={d(start + i * step)}>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </span>
  );
}

function Folio({ n }: { n: number }) {
  return <span className="fb-folio">{n}</span>;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join(" ");

/* ------------------------------ الصفحات ------------------------------ */

function Cover({ p }: { p: Data }) {
  return (
    <div className="fb-cover-in">
      <span className="pattern fb-cover-pattern" aria-hidden="true" />
      <span className="fb-cover-frame" aria-hidden="true" />
      <img className="fb-cover-logo" src="/brand/logo-on-purple.svg" alt="قبس" />
      <div className="fb-cover-mid">
        <span className="fb-cover-kicker">ملف إنجاز</span>
        <h1>{p.full_name ?? p.first_name}</h1>
        <span className="fb-cover-sub">
          البرنامج الأول{p.grade ? ` · الصف ${p.grade === 8 ? "الثامن" : "التاسع"}` : ""}
        </span>
      </div>
      <div className="fb-cover-flames" aria-label={`${p.items.length} شعلات`}>
        {p.items.map((i) => (
          <img key={i.week_number} src="/brand/flame.svg" alt="" />
        ))}
      </div>
    </div>
  );
}

function Owner({ p }: { p: Data }) {
  const name = p.full_name ?? p.first_name;
  return (
    <div className="fb-pc fb-center">
      <p className="fb-kicker fb-fade" style={d(120)}>
        هذا الكتاب لـ
      </p>
      <div className="fb-portrait fb-fade" style={d(260)}>
        <span className="fb-portrait-line" aria-hidden="true" />
        <span className="fb-portrait-photo">
          {p.avatar_path ? <img src={p.avatar_path} alt={name} /> : <b>{initials(name)}</b>}
        </span>
      </div>
      <h2 className="fb-name">
        <Words text={name} start={450} />
      </h2>
      <div className="fb-rule fb-draw" style={d(900)} />
      <p className="fb-small fb-fade" style={d(1050)}>
        {p.group ? `${p.group} · ` : ""}البرنامج الأول من قبس
        <br />
        غزة
      </p>
      <Folio n={1} />
    </div>
  );
}

function About({ p, go }: { p: Data; go: (spread: number) => void }) {
  return (
    <div className="fb-pc">
      <p className="fb-kicker fb-fade" style={d(120)}>
        البداية
      </p>
      <h2 className="fb-h">
        <Words text="عنّي" />
      </h2>
      <div className="fb-rule fb-draw" style={d(600)} />
      <p className="fb-text fb-fade" style={d(750)}>
        {p.bio ?? `أنا ${p.first_name}، وهذه رحلتي في تعلّم البرمجة مع قبس. كل صفحة هنا لعبة بنيتها بيدي.`}
      </p>
      {p.items.length > 0 && (
        <nav className="fb-toc fb-fade" style={d(950)} aria-label="الفهرس">
          {p.items.map((i, k) => (
            <button key={i.week_number} type="button" onClick={() => go(k + 2)}>
              <span className="n">{i.week_number}</span>
              <span className="t">{i.title}</span>
              <i />
              <span className="pg">{(k + 1) * 2 + 1}</span>
            </button>
          ))}
        </nav>
      )}
      <Folio n={2} />
    </div>
  );
}

function WeekRight({ item, n }: { item: Data["items"][number]; n: number }) {
  return (
    <div className="fb-pc">
      <p className="fb-kicker fb-fade" style={d(120)}>
        الأسبوع {item.week_number} · {item.week_title}
      </p>
      <h2 className="fb-h">
        <Words text={item.title} />
      </h2>
      <figure className="fb-plate fb-fade" style={d(700)}>
        {item.cover_path ? (
          <img src={item.cover_path} alt={`لعبة ${item.title}`} />
        ) : (
          <span className="fb-plate-empty">
            <img src="/brand/flame.svg" alt="" />
          </span>
        )}
        <figcaption>لعبة {item.title}</figcaption>
      </figure>
      <Folio n={n} />
    </div>
  );
}

function WeekLeft({ item, n }: { item: Data["items"][number]; n: number }) {
  return (
    <div className="fb-pc">
      {item.description && (
        <>
          <p className="fb-kicker fb-fade" style={d(120)}>
            عن اللعبة
          </p>
          <p className="fb-text fb-fade" style={d(260)}>
            {item.description}
          </p>
        </>
      )}
      {item.mentor_feedback && (
        <blockquote className="fb-quote fb-fade" style={d(520)}>
          <span>كلمة المرشد</span>
          {item.mentor_feedback}
        </blockquote>
      )}
      <div className="fb-week-foot fb-fade" style={d(760)}>
        {item.game_url ? (
          <a href={item.game_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
            جرّب اللعبة ↗
          </a>
        ) : (
          <span />
        )}
        <span className="fb-muted">{arDate(item.reviewed_at)}</span>
      </div>
      <Folio n={n} />
    </div>
  );
}

function Closing({ p, n }: { p: Data; n: number }) {
  return (
    <div className="fb-pc fb-center">
      <img className="fb-fade fb-end-flame" style={d(150)} src="/brand/flame.svg" alt="" />
      <p className="fb-end fb-fade" style={d(350)}>
        كل لعبة بنيتها
        <br />
        تُضيء الطريق لمن بعدك.
      </p>
      <div className="fb-rule fb-draw" style={d(700)} />
      <p className="fb-small fb-fade" style={d(850)}>
        {p.items.length} {p.items.length === 1 ? "شعلة" : "شعلات"} أشعلها {p.first_name} حتى الآن
        <br />
        والكتاب يكبر مع كل أسبوع.
      </p>
      <Folio n={n} />
    </div>
  );
}

function BackCover() {
  return (
    <div className="fb-cover-in fb-backcover">
      <span className="pattern fb-cover-pattern" aria-hidden="true" />
      <img src="/brand/logo-on-purple.svg" alt="قبس" style={{ width: "32%" }} />
      <span className="fb-cover-sub">قبس · غزة</span>
    </div>
  );
}

/* ------------------------------ المشاركة ------------------------------ */

function ShareButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href.split("#")[0];
    const text = `ملف إنجاز ${name} في قبس — ألعاب بناها بنفسه`;
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text, url });
        return;
      } catch {
        // ألغى المشاركة — لا شيء
        return;
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" className="fb-share" onClick={share}>
      {copied ? "نُسخ الرابط ✓" : "مشاركة"}
    </button>
  );
}

/* ------------------------------ الكتاب ------------------------------ */

export function FlipBook({ p, backHref, shareable }: { p: Data; backHref: string; shareable: boolean }) {
  const [spread, setSpread] = useState(0); // 0 = مغلق
  const [page, setPage] = useState(0); // للجوال: رقم الصفحة الظاهرة
  const [narrow, setNarrow] = useState(false);
  const [settled, setSettled] = useState(true);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // الصفحات بترتيب القراءة: الغلاف، ثم [يمين، يسار] لكل فتحة، ثم الغلاف الخلفي
  const { faces, rights, lefts } = useMemo(() => {
    const go = (s: number) => setSpread(s);
    const R: Face[] = [{ key: "owner", kind: "page", node: <Owner p={p} /> }];
    const L: Face[] = [{ key: "about", kind: "page", node: <About p={p} go={go} /> }];
    p.items.forEach((it, k) => {
      R.push({ key: `wr${k}`, kind: "page", node: <WeekRight item={it} n={(k + 1) * 2 + 1} /> });
      L.push({ key: `wl${k}`, kind: "page", node: <WeekLeft item={it} n={(k + 1) * 2 + 2} /> });
    });
    R.push({ key: "end", kind: "page", node: <Closing p={p} n={(p.items.length + 1) * 2 + 1} /> });
    const cover: Face = { key: "cover", kind: "cover", node: <Cover p={p} /> };
    const back: Face = { key: "back", kind: "back", node: <BackCover /> };
    const all: Face[] = [cover];
    R.forEach((r, i) => {
      all.push(r);
      all.push(L[i] ?? back);
    });
    return { faces: all, rights: R, lefts: [cover, ...L, back] };
  }, [p]);

  const leaves = rights.length; // الورقة j: وجهها = lefts[j]، ظهرها = rights[j]
  const maxSpread = leaves;
  const maxPage = faces.length - 1;

  const turn = useCallback(
    (dir: 1 | -1) => {
      setSettled(false);
      window.setTimeout(() => setSettled(true), FLIP_MS * 0.75);
      if (narrow) setPage((c) => Math.min(maxPage, Math.max(0, c + dir)));
      else setSpread((s) => Math.min(maxSpread, Math.max(0, s + dir)));
    },
    [narrow, maxPage, maxSpread],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") turn(1);
      if (e.key === "ArrowRight") turn(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

  // الانتقال بين وضع الجوال والشاشة العريضة يحافظ على المكان
  useEffect(() => {
    if (narrow) setPage(spread === 0 ? 0 : spread * 2 - 1);
    else setSpread(page === 0 ? 0 : Math.ceil(page / 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow]);

  const closed = narrow ? page === 0 : spread === 0;
  const atEnd = narrow ? page === maxPage : spread === maxSpread;
  const label = closed
    ? "الغلاف"
    : narrow
      ? `صفحة ${page} من ${maxPage}`
      : spread === maxSpread
        ? "النهاية"
        : `الصفحتان ${spread * 2 - 1}–${spread * 2}`;

  const faceState = (visible: boolean) => (visible ? (settled ? "on" : "wait") : "off");

  return (
    <div
      className="fb-root"
      dir="rtl"
      data-closed={closed}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 40) turn(dx > 0 ? 1 : -1); // السحب نحو اليمين = الصفحة التالية (كتاب عربي)
      }}
    >
      <div className="fb-glow" aria-hidden="true" />

      <div className="fb-top">
        <Link href={backHref} className="fb-link">
          {backHref === "/" ? "→ موقع قبس" : "→ رجوع"}
        </Link>
        <div className="fb-top-actions">
          {shareable && <ShareButton name={p.first_name} />}
          <button type="button" className="fb-pdf" onClick={() => window.print()}>
            تحميل PDF
          </button>
        </div>
      </div>

      {narrow ? (
        <div className="fb-single" aria-live="polite">
          {faces.map((f, i) => (
            <div
              key={f.key}
              className={`fb-sheet fb-${f.kind}`}
              data-flipped={i < page}
              style={{ zIndex: i < page ? faces.length + i : faces.length - i }}
              onClick={() => (i === page ? turn(1) : undefined)}
              aria-hidden={i !== page}
            >
              <div className="fb-face" data-on={faceState(i === page)}>
                {f.node}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="fb-stage">
          <div className="fb-book" data-closed={closed}>
            <div className="fb-board" aria-hidden="true" />
            {/* الصفحة اليمنى تحت كل الأوراق المقلوبة (تظهر فقط أثناء أول قلبة) */}
            <div className="fb-base fb-right" aria-hidden="true">
              <div className="fb-face fb-endpaper" />
            </div>
            {/* الغلاف الخلفي في أسفل الكومة اليسرى */}
            <div className="fb-base fb-left" onClick={() => turn(1)}>
              <div className="fb-face fb-back" data-on={faceState(spread === maxSpread)}>
                {lefts[leaves].node}
              </div>
            </div>
            {Array.from({ length: leaves }, (_, j) => {
              const flipped = j < spread;
              return (
                <div
                  key={j}
                  className="fb-leaf"
                  data-flipped={flipped}
                  style={{
                    zIndex: flipped ? j + 1 : leaves * 2 - j,
                    transform: `translateZ(${flipped ? (j + 1) * 0.8 : (leaves - j) * 0.8}px) rotateY(${flipped ? 180 : 0}deg)`,
                  }}
                >
                  <div
                    className={`fb-face fb-front ${j === 0 ? "fb-cover" : ""}`}
                    data-on={faceState(!flipped && j === spread)}
                    onClick={() => turn(1)}
                  >
                    {lefts[j].node}
                  </div>
                  <div className="fb-face fb-backside" data-on={faceState(flipped && j === spread - 1)} onClick={() => turn(-1)}>
                    {rights[j].node}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="fb-hint" data-show={closed}>
        اضغط على الغلاف لتفتح الكتاب
      </div>

      <div className="fb-nav">
        <button type="button" onClick={() => turn(-1)} disabled={closed} aria-label="الصفحة السابقة">
          →
        </button>
        <span>{label}</span>
        <button type="button" onClick={() => turn(1)} disabled={atEnd} aria-label="الصفحة التالية">
          ←
        </button>
      </div>
    </div>
  );
}
