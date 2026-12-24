import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/program1";

export const metadata: Metadata = {
  title: "[اسم البرنامج]",
  description:
    "البرنامج الأول من قبس: برمجة وتفكير منطقي لطلاب الصفين الثامن والتاسع في غزة، يبني فيه كل مشارك لعبته الأولى.",
  openGraph: {
    title: "[اسم البرنامج] | قبس",
    description:
      "البرنامج الأول من قبس: برمجة وتفكير منطقي لطلاب الصفين الثامن والتاسع في غزة، يبني فيه كل مشارك لعبته الأولى.",
  },
};

export default function FirstProgramPage() {
  const { concepts, week, who } = content;
  return (
    <div
      className="page page-program1"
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
        <SiteHeader current="program1" />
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
            <div style={{ flex: "1 1 480px", minWidth: "0", display: "flex", flexDirection: "column", gap: "26px" }}>
              <Link
                className="ulink rise"
                href="/programs"
                style={{
                  alignSelf: "flex-start",
                  color: "#4F4562",
                  fontSize: "16px",
                  padding: "6px 0",
                  animationDelay: "0.05s",
                }}
              >
                → برامجنا
              </Link>
              <h1
                style={{
                  margin: "0",
                  fontFamily: "'El Messiri', serif",
                  fontWeight: "600",
                  fontSize: "clamp(34px, 4vw, 54px)",
                  lineHeight: "1.15",
                  color: "#4B2E83",
                  letterSpacing: "-0.01em",
                }}
              >
                <span className="rise" style={{ display: "block", animationDelay: "0.12s" }}>
                  [اسم البرنامج]
                </span>
              </h1>
              <p
                className="rise"
                style={{
                  margin: "0",
                  fontSize: "18px",
                  lineHeight: "1.85",
                  color: "#2A1E3A",
                  maxWidth: "38ch",
                  animationDelay: "0.3s",
                }}
              >
                برنامج برمجة وتفكير منطقي لطلاب الصفين 8 و9، يبني فيه كل مشارك لعبته الخاصة، ويختتم بمسابقة لمشاريع
                الدفعة.
              </p>
              <div
                className="rise"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px 28px",
                  fontSize: "16px",
                  color: "#4F4562",
                  animationDelay: "0.42s",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <img
                    src="/brand/flame.svg"
                    alt=""
                    aria-hidden="true"
                    style={{ width: "14px", height: "19px", display: "block" }}
                  />
                  طلاب وطالبات الصفين 8 و9
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <img
                    src="/brand/flame.svg"
                    alt=""
                    aria-hidden="true"
                    style={{ width: "14px", height: "19px", display: "block" }}
                  />
                  6 مشاركين كحدّ أقصى
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <img
                    src="/brand/flame.svg"
                    alt=""
                    aria-hidden="true"
                    style={{ width: "14px", height: "19px", display: "block" }}
                  />
                  لقاء وجاهي كل أسبوع
                </span>
              </div>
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
                  href="/programs/first/register"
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
                  سجّل اهتمامك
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
            <div className="rise" style={{ flex: "1 1 380px", minWidth: "0", animationDelay: "0.35s" }}>
              <PhotoSlot
                id="first-1"
                label="صورة: مشارك يبني لعبته على الجوال"
                style={{
                  width: "100%",
                  aspectRatio: "4 / 5",
                  borderRadius: "24px",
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
      <section id="learn" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
              ماذا يتعلّمون
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              أساسيات البرمجة خطوة بخطوة، على تطبيق OctoStudio المجاني.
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
            {concepts.map((i, iIndex) => (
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
      <section id="week" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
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
              أسبوع في البرنامج
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              أربع محطات تتكرّر كل أسبوع، ويكبر المشروع معها.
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
            {week.map((i, iIndex) => (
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
      <section id="join" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
              من يمكنه الانضمام
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نفتح التقديم لعدد محدود في كل دفعة.
            </p>
            <div style={{ display: "flex", marginTop: "8px" }}>
              <a
                className="btn"
                href="/programs/first/register"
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
                سجّل اهتمامك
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
            <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.8", color: "#6A5A8C" }}>
              سنتواصل معك حين يُفتح باب التقديم.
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
            {who.map((i, iIndex) => (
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
