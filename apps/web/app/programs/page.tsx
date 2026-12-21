import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/programs";

export const metadata: Metadata = {
  title: "برامجنا",
  description:
    "برامج قبس التعليمية: البرنامج الأول لطلاب الصفين الثامن والتاسع، وبرامج قادمة للمعلّمين والأهالي والأطفال.",
  openGraph: {
    title: "برامجنا | قبس",
    description:
      "برامج قبس التعليمية: البرنامج الأول لطلاب الصفين الثامن والتاسع، وبرامج قادمة للمعلّمين والأهالي والأطفال.",
  },
};

export default function ProgramsPage() {
  const { common, programs } = content;
  return (
    <div
      className="page page-programs"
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
        <SiteHeader current="programs" />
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
                  شعلة واحدة،
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s", color: "#4B2E83" }}>
                  وبرنامج لكل فئة.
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
                كل برامج قبس تمشي على منهجيتنا نفسها: مجموعات صغيرة، وإيقاع أسبوعي، وقادة من داخل كل دفعة. ما يتغيّر هو
                المحتوى، حسب من نخدم.
              </p>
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
                priority
                id="programs-1"
                label="صورة: لقاء وجاهي مع طلاب البرنامج الأول"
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
              برامجنا
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نبدأ ببرنامج واحد ونتقنه، ثم نفتح البرامج التالية واحدًا تلو الآخر.
            </p>
          </div>
          <div
            style={{ flex: "2 1 560px", display: "flex", flexDirection: "column", borderBottom: "1px solid #E2D7C8" }}
          >
            {programs.map((g, gIndex) => (
              <Fragment key={gIndex}>
                <a
                  className="row"
                  href={g.href}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px 32px",
                    alignItems: "center",
                    padding: "32px 0",
                    borderTop: "1px solid #E2D7C8",
                    color: "#2A1E3A",
                  }}
                >
                  <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <h3
                      style={{
                        margin: "0",
                        fontFamily: "'El Messiri', serif",
                        fontSize: "25px",
                        fontWeight: "600",
                        color: g.color,
                      }}
                    >
                      {g.title}
                    </h3>
                    <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.8", color: "#4F4562" }}>{g.text}</p>
                  </div>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      padding: "8px 16px",
                      borderRadius: "999px",
                      background: g.tagBg,
                      color: g.tagFg,
                    }}
                  >
                    {g.tag}
                  </span>
                  <span className="rowarrow" aria-hidden="true" style={{ display: "flex", color: "#4B2E83" }}>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </span>
                </a>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section id="common" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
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
              ما يجمعها
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              أيًّا كانت الفئة، كل برنامج في قبس يحمل هذه الملامح.
            </p>
            <Link
              className="ulink"
              href="/method"
              style={{
                alignSelf: "flex-start",
                color: "#4B2E83",
                fontWeight: "700",
                fontSize: "17px",
                padding: "8px 0",
              }}
            >
              اقرأ منهجيتنا ←
            </Link>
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
            {common.map((i, iIndex) => (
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
