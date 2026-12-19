"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV, type PageKey } from "./nav";

export function SiteHeader({ current }: { current: PageKey }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // الهيدر ثابت: يصير له خلفية وظل خفيف ويصغر الشعار بعد بداية التمرير
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const active = current === "program1" ? "programs" : current;

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const logo = (
    <Link
      href="/"
      aria-label="قبس - الرئيسية"
      className="hin"
      style={{ display: "flex", animationDelay: "0.05s" }}
      onClick={() => setOpen(false)}
    >
      <img
        src="/brand/logo-mark.svg"
        alt="قبس"
        style={{
          width: scrolled && !open ? "57px" : "77px",
          height: scrolled && !open ? "47px" : "63px",
          display: "block",
          transition: "width .35s cubic-bezier(.16,1,.3,1), height .35s cubic-bezier(.16,1,.3,1)",
        }}
      />
    </Link>
  );

  return (
    <>
      {/* مساحة بديلة بنفس ارتفاع الهيدر حتى لا يتحرك محتوى الصفحة تحته */}
      <div aria-hidden="true" style={{ height: "100px", flexShrink: 0 }} />
      <header
        className={scrolled ? "site-header is-scrolled" : "site-header"}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          padding: scrolled ? "10px 40px" : "18px 40px",
          background: scrolled ? "rgba(250, 245, 237, 0.86)" : "transparent",
          backdropFilter: scrolled ? "saturate(1.4) blur(14px)" : "none",
          WebkitBackdropFilter: scrolled ? "saturate(1.4) blur(14px)" : "none",
          boxShadow: scrolled ? "0 1px 0 rgba(75, 46, 131, 0.08), 0 10px 30px -18px rgba(42, 30, 58, 0.35)" : "none",
          transition: "padding .35s cubic-bezier(.16,1,.3,1), background-color .35s, box-shadow .35s",
        }}
      >
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "24px",
          }}
        >
          {logo}
          <nav
            className="navlinks"
            aria-label="القائمة الرئيسية"
            style={{ gap: "36px", alignItems: "center", fontSize: "16px" }}
          >
            {NAV.map((item, i) => {
              const isCurrent = item.key === active;
              return (
                <Link
                  key={item.key}
                  className="ulink hin"
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  style={{
                    color: isCurrent ? "#4B2E83" : "#4F4562",
                    fontWeight: isCurrent ? 700 : undefined,
                    padding: "10px 0",
                    animationDelay: `${0.15 + i * 0.07}s`,
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Link
              className="btn hin"
              href="/contact"
              aria-current={active === "contact" ? "page" : undefined}
              style={{
                animationDelay: "0.55s",
                border: "1px solid #4B2E83",
                color: active === "contact" ? "#FFFFFF" : "#4B2E83",
                background: active === "contact" ? "#4B2E83" : "transparent",
                padding: "12px 22px",
                borderRadius: "999px",
                fontSize: "15px",
                fontWeight: 500,
              }}
            >
              تواصل معنا
            </Link>
            <button
              className="menubtn hin"
              type="button"
              aria-label="فتح القائمة"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "999px",
                border: "1px solid #C9B8E0",
                background: "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4B2E83"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 8h16M8 16h12" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="القائمة">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {logo}
            <button
              type="button"
              aria-label="إغلاق القائمة"
              onClick={() => setOpen(false)}
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "999px",
                border: "1px solid #C9B8E0",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4B2E83"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav
            aria-label="القائمة الرئيسية"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {[{ key: "home", label: "الرئيسية", href: "/" }, ...NAV].map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={item.key === active ? "page" : undefined}
                style={{
                  fontFamily: "'El Messiri', serif",
                  fontSize: "25px",
                  fontWeight: 600,
                  padding: "10px 0",
                  color: item.key === active ? "#4B2E83" : "#2A1E3A",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            className="btn"
            href="/contact"
            onClick={() => setOpen(false)}
            style={{
              alignSelf: "center",
              background: "#F9B562",
              color: "#1E1138",
              padding: "16px 34px",
              borderRadius: "999px",
              fontWeight: 700,
              fontSize: "17px",
            }}
          >
            تواصل معنا
          </Link>
        </div>
      )}
    </>
  );
}
