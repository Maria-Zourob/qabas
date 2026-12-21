import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/partners";

export const metadata: Metadata = {
  title: "شركاؤنا",
  description: "شركاء قبس: مؤسسات وأفراد يؤمنون بأن مجموعة صغيرة اليوم قادرة على أن تُضيء من حولها غدًا. كن شريكًا لدفعة.",
  openGraph: {
    title: "شركاؤنا | قبس",
    description:
      "شركاء قبس: مؤسسات وأفراد يؤمنون بأن مجموعة صغيرة اليوم قادرة على أن تُضيء من حولها غدًا. كن شريكًا لدفعة.",
  },
};

export default function PartnersPage() {
  const { gives, ways } = content;
  return (
    <div
      className="page page-partners"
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
        <SiteHeader current="partners" />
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
                  كل شراكة
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s", color: "#4B2E83" }}>
                  تُشعل دفعة.
                </span>
              </h1>
              <p
                className="rise"
                style={{
                  margin: "0",
                  fontSize: "18px",
                  lineHeight: "1.85",
                  color: "#4F4562",
                  maxWidth: "40ch",
                  animationDelay: "0.4s",
                }}
              >
                نعمل مع مؤسسات وأفراد يؤمنون بأن مجموعة صغيرة من الطلاب، حين نرافقها جيدًا، قادرة على أن تُضيء من حولها.
              </p>
              <div
                className="rise"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px",
                  alignItems: "center",
                  animationDelay: "0.55s",
                }}
              >
                <a
                  className="btn"
                  href="/contact?as=partner#message"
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
                  ابدأ شراكة معنا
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
                </a>
                <a
                  className="ulink"
                  href="#start"
                  style={{ color: "#4B2E83", padding: "14px 4px", fontSize: "17px", fontWeight: "700" }}
                >
                  حمّل الملف التعريفي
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
                id="partners-1"
                label="صورة: لقاء الفريق مع شريك"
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
      <section id="list" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
              شركاؤنا
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              المؤسسات التي آمنت بالفكرة وحملتها معنا.
            </p>
          </div>
          <div
            className="logos"
            style={{
              flex: "2 1 560px",
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "20px",
            }}
          >
            <PhotoSlot
              id="partners-2"
              label="شعار شريك الدفعة الأولى"
              style={{
                aspectRatio: "3 / 2",
                borderRadius: "20px",
                background: "#FAF5ED",
                border: "1px solid #E6DCCF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4F4562",
                fontSize: "15px",
              }}
            />
            <div
              style={{
                aspectRatio: "3 / 2",
                borderRadius: "20px",
                border: "1.5px dashed #C9B8E0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4B2E83",
                fontFamily: "'El Messiri', serif",
                fontSize: "18px",
                boxSizing: "border-box",
              }}
            >
              مكانك هنا
            </div>
            <div
              style={{
                aspectRatio: "3 / 2",
                borderRadius: "20px",
                border: "1.5px dashed #C9B8E0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4B2E83",
                fontFamily: "'El Messiri', serif",
                fontSize: "18px",
                boxSizing: "border-box",
              }}
            >
              مكانك هنا
            </div>
          </div>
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
              أشكال الشراكة
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              لكل شريك طريقته في دعم الشعلة، وكلها تصنع فرقًا.
            </p>
          </div>
          <div
            className="pair"
            style={{
              flex: "2 1 560px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "40px 48px",
            }}
          >
            {ways.map((i, iIndex) => (
              <Fragment key={iIndex}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    paddingTop: "24px",
                    borderTop: "1px solid #E2D7C8",
                  }}
                >
                  <h3
                    style={{
                      margin: "0",
                      fontFamily: "'El Messiri', serif",
                      fontSize: "20px",
                      fontWeight: "600",
                      color: "#2A1E3A",
                    }}
                  >
                    {i.title}
                  </h3>
                  <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.8", color: "#4F4562" }}>{i.text}</p>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section id="start" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
              ما نقدّمه لشركائنا
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نتعامل مع كل شراكة كعلاقة طويلة، لا كدعم لمرة واحدة.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", marginTop: "8px" }}>
              <a
                className="btn"
                href="/contact?as=partner#message"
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
                ابدأ شراكة معنا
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
              </a>
            </div>
          </div>
          <div
            className="pair"
            style={{
              flex: "2 1 560px",
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "40px 48px",
            }}
          >
            {gives.map((i, iIndex) => (
              <Fragment key={iIndex}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    paddingTop: "24px",
                    borderTop: "1px solid #E2D7C8",
                  }}
                >
                  <h3
                    style={{
                      margin: "0",
                      fontFamily: "'El Messiri', serif",
                      fontSize: "20px",
                      fontWeight: "600",
                      color: "#2A1E3A",
                    }}
                  >
                    {i.title}
                  </h3>
                  <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.8", color: "#4F4562" }}>{i.text}</p>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
