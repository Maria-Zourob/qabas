import "./page.css";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/forms/contact-form";
import { SITE } from "@/components/nav";
import { PhotoSlot } from "@/components/photo-slot";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "تواصل مع فريق قبس: سؤال، فكرة، شراكة أو رغبة في التطوّع، نسمع منك ونردّ عليك.",
  openGraph: {
    title: "تواصل معنا | قبس",
    description: "تواصل مع فريق قبس: سؤال، فكرة، شراكة أو رغبة في التطوّع، نسمع منك ونردّ عليك.",
  },
};

export default function ContactPage() {
  return (
    <div
      className="page page-contact"
      dir="rtl"
      style={{ fontFamily: "'Tajawal', sans-serif", color: "#2A1E3A", background: "#FAF5ED", width: "100%" }}
    >
      <section
        id="top"
        style={{
          position: "relative",
          background: "#FAF5ED",
          color: "#2A1E3A",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <SiteHeader current="contact" />
        <div style={{ padding: "48px 40px 112px" }}>
          <div
            style={{
              maxWidth: "1240px",
              margin: "0 auto",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "56px",
            }}
          >
            <div style={{ flex: "1 1 460px", minWidth: "0", display: "flex", flexDirection: "column", gap: "28px" }}>
              <h1
                style={{
                  margin: "0",
                  fontFamily: "'El Messiri', serif",
                  fontWeight: "600",
                  fontSize: "clamp(34px, 4vw, 54px)",
                  lineHeight: "1.15",
                  color: "#2A1E3A",
                  letterSpacing: "-0.01em",
                }}
              >
                <span className="rise" style={{ display: "block", animationDelay: "0.1s" }}>
                  لنُشعل شيئًا
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s", color: "#4B2E83" }}>
                  معًا.
                </span>
              </h1>
              <p
                className="rise"
                style={{
                  margin: "0",
                  fontSize: "18px",
                  lineHeight: "1.85",
                  color: "#4F4562",
                  maxWidth: "38ch",
                  animationDelay: "0.4s",
                }}
              >
                سؤال عن برامجنا، فكرة شراكة، أو رغبة في التطوّع. اكتب لنا، ونردّ عليك في أقرب وقت.
              </p>
              <div className="rise" style={{ display: "flex", animationDelay: "0.55s" }}>
                <a
                  className="btn"
                  href="#message"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: "#F9B562",
                    color: "#1E1138",
                    padding: "18px 32px",
                    borderRadius: "999px",
                    fontWeight: "700",
                    fontSize: "17px",
                  }}
                >
                  اكتب لنا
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
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </a>
              </div>
            </div>
            <div
              className="rise"
              style={{
                flex: "1 1 440px",
                minWidth: "0",
                overflow: "hidden",
                borderRadius: "28px",
                animationDelay: "0.45s",
              }}
            >
              <PhotoSlot
                id="contact-1"
                label="صورة: الفريق في لقاء مع الطلاب"
                style={{
                  width: "100%",
                  aspectRatio: "5 / 4",
                  background: "#E9DFF3",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#4B2E83",
                  fontSize: "16px",
                }}
              />
            </div>
          </div>
        </div>
      </section>
      <section id="message" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: "48px 96px",
            alignItems: "flex-start",
          }}
        >
          <div
            className="stick"
            style={{ flex: "1 1 300px", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "18px" }}
          >
            <h2
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontWeight: "600",
                fontSize: "clamp(26px, 2.6vw, 34px)",
                lineHeight: "1.25",
                color: "#4B2E83",
                textWrap: "balance",
              }}
            >
              راسلنا
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              اترك رسالتك هنا، ويصلك ردّ من أحد أفراد الفريق.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
      <section id="ways" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: "48px 96px",
            alignItems: "flex-start",
          }}
        >
          <div
            className="stick"
            style={{ flex: "1 1 300px", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "18px" }}
          >
            <h2
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontWeight: "600",
                fontSize: "clamp(26px, 2.6vw, 34px)",
                lineHeight: "1.25",
                color: "#4B2E83",
                textWrap: "balance",
              }}
            >
              طرق أخرى
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              إن كنت تفضّل التواصل المباشر، تجدنا هنا.
            </p>
          </div>
          <div
            className="pair"
            style={{
              flex: "2 1 560px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "16px",
            }}
          >
            <a
              className="way"
              href="#ways"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                padding: "24px",
                borderRadius: "20px",
                background: "#FFFFFF",
                border: "1px solid #E6DCCF",
                color: "#2A1E3A",
              }}
            >
              <span
                style={{
                  flex: "none",
                  width: "52px",
                  height: "52px",
                  borderRadius: "16px",
                  background: "#4B2E83",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F9B562"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M4 7l8 6 8-6" />
                </svg>
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600" }}>
                  البريد الإلكتروني
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>{SITE.email || SITE.emailLabel}</span>
              </span>
            </a>
            <a
              className="way"
              href="#ways"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                padding: "24px",
                borderRadius: "20px",
                background: "#FFFFFF",
                border: "1px solid #E6DCCF",
                color: "#2A1E3A",
              }}
            >
              <span
                style={{
                  flex: "none",
                  width: "52px",
                  height: "52px",
                  borderRadius: "16px",
                  background: "#4B2E83",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F9B562"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" />
                  <path d="M8.5 10.5h7M8.5 13.5h4.5" />
                </svg>
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600" }}>واتساب</span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>
                  {SITE.whatsapp ? `+${SITE.whatsapp}` : "[رقم واتساب قبس]"}
                </span>
              </span>
            </a>
            <a
              className="way"
              href="#ways"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                padding: "24px",
                borderRadius: "20px",
                background: "#FFFFFF",
                border: "1px solid #E6DCCF",
                color: "#2A1E3A",
              }}
            >
              <span
                style={{
                  flex: "none",
                  width: "52px",
                  height: "52px",
                  borderRadius: "16px",
                  background: "#4B2E83",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F9B562"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
                </svg>
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600" }}>تابعنا</span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>إنستغرام · فيسبوك · لينكدإن</span>
              </span>
            </a>
            <a
              className="way"
              href="#ways"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                padding: "24px",
                borderRadius: "20px",
                background: "#FFFFFF",
                border: "1px solid #E6DCCF",
                color: "#2A1E3A",
              }}
            >
              <span
                style={{
                  flex: "none",
                  width: "52px",
                  height: "52px",
                  borderRadius: "16px",
                  background: "#4B2E83",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F9B562"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                </svg>
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600" }}>
                  الملف التعريفي
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>حمّل ملف قبس (PDF)</span>
              </span>
            </a>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
