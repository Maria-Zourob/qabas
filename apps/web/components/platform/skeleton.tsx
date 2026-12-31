// هيكل مؤقت يظهر فورًا أثناء تحميل صفحة من صفحات المنصة (loading.tsx)
// بنفس شكل الشريط الجانبي والمحتوى، حتى ما «تقفز» الصفحة لما توصل البيانات.
export function PlatformSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="pf" dir="rtl" aria-busy="true" aria-live="polite">
      <aside className="pf-side">
        <div className="pf-top">
          <span className="pf-brand">
            <img src="/brand/logo-mark.svg" alt="قبس" />
            <span>
              <b>منصة قبس</b>
            </span>
          </span>
        </div>
        <nav className="pf-nav" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="sk sk-nav" />
          ))}
        </nav>
      </aside>
      <main className="pf-main">
        <span className="sr-only">جاري التحميل…</span>
        <div className="sk-head">
          <span className="sk sk-title" />
          <span className="sk sk-line" />
        </div>
        <div className="sk-tiles">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="sk sk-tile" />
          ))}
        </div>
        {Array.from({ length: cards }, (_, i) => (
          <span key={i} className="sk sk-card" />
        ))}
      </main>
    </div>
  );
}
