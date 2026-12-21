import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "الصفحة غير موجودة" };

// صفحة 404 بهوية قبس: شعلة مطفأة تنتظر من يُشعلها
export default function NotFound() {
  return (
    <div className="page page-404" dir="rtl" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <section style={{ flex: 1, display: "flex", flexDirection: "column", background: "#FAF5ED" }}>
        <SiteHeader current="home" />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: "22px",
            padding: "40px 24px 96px",
          }}
        >
          <img
            src="/brand/flame.svg"
            alt=""
            aria-hidden="true"
            style={{ width: "64px", height: "auto", filter: "grayscale(1)", opacity: 0.35 }}
          />
          <span style={{ fontFamily: "'El Messiri', serif", fontSize: "16px", fontWeight: 600, color: "#B86E12" }}>
            404
          </span>
          <h1
            style={{
              margin: 0,
              fontFamily: "'El Messiri', serif",
              fontWeight: 600,
              fontSize: "clamp(28px, 3vw, 40px)",
              color: "#2A1E3A",
              lineHeight: 1.3,
            }}
          >
            هذه الصفحة لم تُشعَل بعد
          </h1>
          <p style={{ margin: 0, maxWidth: "40ch", fontSize: "17px", lineHeight: 1.9, color: "#4F4562" }}>
            ربما تغيّر الرابط أو لم تعد الصفحة موجودة. ارجع إلى البداية، أو اكتب لنا إن كنت تبحث عن شيء محدد.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", marginTop: "8px" }}>
            <Link
              className="btn"
              href="/"
              style={{
                background: "#F9B562",
                color: "#1E1138",
                padding: "15px 28px",
                borderRadius: "999px",
                fontWeight: 700,
              }}
            >
              العودة إلى الرئيسية
            </Link>
            <Link
              className="btn"
              href="/contact"
              style={{
                border: "1px solid #4B2E83",
                color: "#4B2E83",
                padding: "15px 28px",
                borderRadius: "999px",
                fontWeight: 600,
              }}
            >
              تواصل معنا
            </Link>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
