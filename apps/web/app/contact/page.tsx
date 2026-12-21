import "./page.css";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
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
          <form
            style={{
              flex: "2 1 560px",
              minWidth: "0",
              display: "flex",
              flexDirection: "column",
              gap: "26px",
              paddingTop: "32px",
              borderTop: "1px solid #E2D7C8",
            }}
          >
            <fieldset
              style={{
                margin: "0",
                padding: "0",
                border: "none",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <legend
                style={{ padding: "0", marginBottom: "12px", fontSize: "15px", fontWeight: "700", color: "#2A1E3A" }}
              >
                أتواصل بصفتي
              </legend>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <label
                  className="pill"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 18px",
                    borderRadius: "999px",
                    cursor: "pointer",
                    fontSize: "15px",
                    fontWeight: "500",
                    border: "1.5px solid #4B2E83",
                    background: "#4B2E83",
                    color: "#FFFFFF",
                  }}
                >
                  <input
                    type="radio"
                    name="who"
                    defaultChecked
                    style={{ position: "absolute", opacity: "0", width: "1px", height: "1px" }}
                  />
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#F9B562"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 9l9-4 9 4-9 4-9-4z" />
                    <path d="M7 11v4c0 1.5 2.5 3 5 3s5-1.5 5-3v-4" />
                  </svg>
                  طالب أو ولي أمر
                </label>
                <label
                  className="pill"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 18px",
                    borderRadius: "999px",
                    cursor: "pointer",
                    fontSize: "15px",
                    fontWeight: "500",
                    border: "1px solid #E2D7C8",
                    background: "#FAF5ED",
                    color: "#2A1E3A",
                  }}
                >
                  <input
                    type="radio"
                    name="who"
                    style={{ position: "absolute", opacity: "0", width: "1px", height: "1px" }}
                  />
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8C7FA3"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="4" y="3" width="16" height="18" rx="2" />
                    <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
                  </svg>
                  مؤسسة أو شريك
                </label>
                <label
                  className="pill"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 18px",
                    borderRadius: "999px",
                    cursor: "pointer",
                    fontSize: "15px",
                    fontWeight: "500",
                    border: "1px solid #E2D7C8",
                    background: "#FAF5ED",
                    color: "#2A1E3A",
                  }}
                >
                  <input
                    type="radio"
                    name="who"
                    style={{ position: "absolute", opacity: "0", width: "1px", height: "1px" }}
                  />
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8C7FA3"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />
                  </svg>
                  متطوّع أو مدرّب
                </label>
                <label
                  className="pill"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 18px",
                    borderRadius: "999px",
                    cursor: "pointer",
                    fontSize: "15px",
                    fontWeight: "500",
                    border: "1px solid #E2D7C8",
                    background: "#FAF5ED",
                    color: "#2A1E3A",
                  }}
                >
                  <input
                    type="radio"
                    name="who"
                    style={{ position: "absolute", opacity: "0", width: "1px", height: "1px" }}
                  />
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8C7FA3"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="6" cy="12" r="1.4" />
                    <circle cx="12" cy="12" r="1.4" />
                    <circle cx="18" cy="12" r="1.4" />
                  </svg>
                  غير ذلك
                </label>
              </div>
            </fieldset>
            <div
              className="two"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "20px" }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <label htmlFor="name" style={{ fontSize: "15px", fontWeight: "700", color: "#2A1E3A" }}>
                  الاسم
                </label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      right: "16px",
                      top: "50%",
                      marginTop: "-10px",
                      display: "flex",
                      pointerEvents: "none",
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#8C7FA3"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                    </svg>
                  </span>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "15px 50px 15px 16px",
                      borderRadius: "14px",
                      border: "1px solid #E2D7C8",
                      background: "#FAF5ED",
                      fontFamily: "'Tajawal', sans-serif",
                      fontSize: "16px",
                      color: "#2A1E3A",
                    }}
                  />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <label htmlFor="email" style={{ fontSize: "15px", fontWeight: "700", color: "#2A1E3A" }}>
                  البريد الإلكتروني
                </label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      right: "16px",
                      top: "50%",
                      marginTop: "-10px",
                      display: "flex",
                      pointerEvents: "none",
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#8C7FA3"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="M4 7l8 6 8-6" />
                    </svg>
                  </span>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "15px 50px 15px 16px",
                      borderRadius: "14px",
                      border: "1px solid #E2D7C8",
                      background: "#FAF5ED",
                      fontFamily: "'Tajawal', sans-serif",
                      fontSize: "16px",
                      color: "#2A1E3A",
                      textAlign: "right",
                    }}
                  />
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <label htmlFor="msg" style={{ fontSize: "15px", fontWeight: "700", color: "#2A1E3A" }}>
                رسالتك
              </label>
              <div style={{ position: "relative" }}>
                <span
                  style={{ position: "absolute", right: "16px", top: "16px", display: "flex", pointerEvents: "none" }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8C7FA3"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />
                  </svg>
                </span>
                <textarea
                  id="msg"
                  rows={5}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "15px 50px 15px 16px",
                    borderRadius: "14px",
                    border: "1px solid #E2D7C8",
                    background: "#FAF5ED",
                    fontFamily: "'Tajawal', sans-serif",
                    fontSize: "16px",
                    color: "#2A1E3A",
                    resize: "vertical",
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px" }}>
              <button
                className="btn"
                type="button"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  background: "#F9B562",
                  color: "#1E1138",
                  padding: "16px 30px",
                  borderRadius: "999px",
                  border: "none",
                  fontFamily: "'Tajawal', sans-serif",
                  fontWeight: "700",
                  fontSize: "17px",
                  cursor: "pointer",
                }}
              >
                أرسل الرسالة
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
              </button>
              <span style={{ fontSize: "15px", color: "#6A5A8C" }}>لن نشارك بياناتك مع أي جهة.</span>
            </div>
          </form>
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
