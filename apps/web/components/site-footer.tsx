import Link from "next/link";
import { NAV, SITE } from "./nav";

const footerLinks = NAV.filter((n) => n.key !== "team");

export function SiteFooter() {
  const social = [
    { label: "إنستغرام", href: SITE.social.instagram },
    { label: "فيسبوك", href: SITE.social.facebook },
    { label: "لينكدإن", href: SITE.social.linkedin },
  ];
  const ext = (href: string) => (href ? { href, target: "_blank", rel: "noopener noreferrer" } : { href: "/contact" });

  return (
    <footer
      id="contact"
      className="site-footer"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#4B2E83",
        color: "#E4DCF2",
        padding: "72px 40px 28px",
      }}
    >
      <div className="pattern" aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0.08 }} />
      <div
        style={{
          position: "relative",
          maxWidth: "1240px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "44px",
        }}
      >
        <div
          className="fwrap"
          style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "40px" }}
        >
          <div
            className="fcol"
            style={{
              flex: "999 1 460px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              alignItems: "flex-start",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "'El Messiri', serif",
                fontSize: "clamp(26px, 2.6vw, 36px)",
                fontWeight: 600,
                color: "#FFFFFF",
                lineHeight: 1.15,
                textWrap: "balance",
              }}
            >
              عندك فكرة، مكان،
              <br />
              أو وقت تشاركنا إيّاه؟
            </h2>
            <div className="fwrap" style={{ display: "flex", flexWrap: "wrap", gap: "14px", alignItems: "center" }}>
              <Link
                className="btn"
                href="/contact"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  background: "#F9B562",
                  color: "#1E1138",
                  padding: "15px 28px",
                  borderRadius: "999px",
                  fontWeight: 700,
                  fontSize: "17px",
                }}
              >
                راسل فريق قبس
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1E1138"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
              </Link>
              <a
                className="ulink"
                href={SITE.email ? `mailto:${SITE.email}` : "/contact"}
                dir={SITE.email ? "ltr" : undefined}
                style={{ color: "#F9B562", fontSize: "17px", padding: "14px 4px" }}
              >
                {SITE.email || SITE.emailLabel}
              </a>
            </div>
          </div>
          <div className="fcol" style={{ flex: "1 1 460px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <img
              src="/brand/logo-on-purple.svg"
              alt="شعار مشروع قبس التعليمي"
              style={{ width: "118px", height: "auto", display: "block" }}
            />
            <div className="fwrap" style={{ display: "flex", flexWrap: "wrap", gap: "24px 40px" }}>
              <div className="fcol" style={{ flex: "1 1 100px", display: "flex", flexDirection: "column", gap: "2px" }}>
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "17px", color: "#FFFFFF", marginBottom: "8px" }}
                >
                  الموقع
                </span>
                {footerLinks.map((l) => (
                  <Link
                    key={l.key}
                    className="ulink"
                    href={l.href}
                    style={{ color: "#E4DCF2", padding: "6px 0", alignSelf: "flex-start" }}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="fcol" style={{ flex: "1 1 100px", display: "flex", flexDirection: "column", gap: "2px" }}>
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "17px", color: "#FFFFFF", marginBottom: "8px" }}
                >
                  تابعنا
                </span>
                {social.map((s) => (
                  <a
                    key={s.label}
                    className="ulink"
                    {...ext(s.href)}
                    style={{ color: "#E4DCF2", padding: "6px 0", alignSelf: "flex-start" }}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
              <div className="fcol" style={{ flex: "1 1 100px", display: "flex", flexDirection: "column", gap: "2px" }}>
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "17px", color: "#FFFFFF", marginBottom: "8px" }}
                >
                  أين نحن
                </span>
                <span style={{ padding: "6px 0" }}>{SITE.location}</span>
              </div>
            </div>
          </div>
        </div>
        <div
          className="fwrap"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "16px",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "22px",
            fontSize: "14px",
          }}
        >
          <span>© {new Date().getFullYear()} قبس. جميع الحقوق محفوظة.</span>
          <span>صُنع بحبّ في غزّة</span>
        </div>
      </div>
    </footer>
  );
}
