import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GazaMap } from "@/components/gaza-map";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/home";

export const metadata: Metadata = {
  title: { absolute: "قبس | مشروع قبس التعليمي" },
  description:
    "قبس فريق تعليمي من غزة، يصمّم برامج تقنية لمجموعات صغيرة ويرافقها عن قرب، حتى يصبح كل مشارك قبسًا يُضيء من حوله.",
};

const facts = [
  { big: "6", title: "مشاركين كحدّ أقصى", text: "في كل مجموعة، حتى تكون المرافقة حقيقية" },
  { big: "1", title: "لقاء وجاهي كل أسبوع", text: "مع محتوى مسجّل يتعلّمونه في البيت" },
  { big: "", title: "كل دفعة تُخرّج قادة", text: "يرافقون الدفعة التي تليها" },
];

export default function HomePage() {
  const { groups, steps } = content;
  return (
    <div
      className="page page-home"
      dir="rtl"
      style={{ fontFamily: "'Tajawal', sans-serif", color: "#2A1E3A", background: "#FAF5ED", width: "100%" }}
    >
      <section
        id="top"
        style={{
          position: "relative",
          background: "#FAF5ED",
          color: "#2A1E3A",
          minHeight: "min(860px, 100svh)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <SiteHeader current="home" />
        <div
          style={{
            position: "relative",
            zIndex: "1",
            flex: "1",
            display: "flex",
            alignItems: "center",
            padding: "0 40px 48px",
          }}
        >
          <div className="hero-grid">
            <div style={{ minWidth: "0", display: "flex", flexDirection: "column", gap: "26px" }}>
              <h1
                style={{
                  margin: "0",
                  fontFamily: "'El Messiri', serif",
                  fontWeight: "600",
                  fontSize: "clamp(38px, 4.6vw, 62px)",
                  lineHeight: "1.08",
                  letterSpacing: "-0.015em",
                }}
              >
                <span className="rise" style={{ display: "block", animationDelay: "0.1s" }}>
                  نُشعل قبسًا
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s" }}>
                  صغيرًا،
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.34s" }}>
                  ليُضيء{" "}
                  <span className="glowword" style={{ color: "#4B2E83" }}>
                    غزّة
                  </span>
                </span>
              </h1>
              <p
                className="rise"
                style={{
                  margin: "0",
                  fontSize: "17px",
                  lineHeight: "1.9",
                  color: "#4F4562",
                  maxWidth: "38ch",
                  animationDelay: "0.5s",
                }}
              >
                برامج تعليمية تقنية لمجموعات صغيرة، نرافقها عن قرب حتى يحمل كل مشارك الشعلة لمن بعده، من حيٍّ إلى حيّ.
              </p>
              <div
                className="rise"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "14px",
                  alignItems: "center",
                  animationDelay: "0.65s",
                }}
              >
                <a
                  className="btn"
                  href="#about"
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
                  تعرّف على قبس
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
                  href="#partners"
                  style={{ color: "#4B2E83", padding: "14px 4px", fontSize: "17px", fontWeight: "700" }}
                >
                  كن شريكًا لنا
                </a>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minWidth: "0" }}>
              <div className="hero-map" style={{ width: "100%", maxWidth: "620px" }}>
                <GazaMap />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="about" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "64px" }}>
          <div className="why" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "56px 72px" }}>
            <div
              style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "22px", maxWidth: "560px" }}
            >
              <h2
                style={{
                  margin: "0",
                  fontFamily: "'El Messiri', serif",
                  fontWeight: "600",
                  fontSize: "clamp(26px, 2.6vw, 34px)",
                  lineHeight: "1.3",
                  color: "#4B2E83",
                }}
              >
                لماذا «قبس»؟
              </h2>
              <p
                style={{
                  margin: "0",
                  fontFamily: "'El Messiri', serif",
                  fontWeight: "500",
                  fontSize: "clamp(21px, 1.9vw, 25px)",
                  lineHeight: "1.75",
                  color: "#2A1E3A",
                  textWrap: "pretty",
                }}
              >
                القبس شعلة صغيرة تُؤخذ من نارٍ لتُشعل نارًا أخرى. لا نعِدُ بالوصول إلى الجميع، بل نعِدُ أن يُضيء{" "}
                <span style={{ color: "#4B2E83", boxShadow: "inset 0 -0.3em 0 rgba(249, 181, 98, 0.55)" }}>
                  كلُّ من يصلنا
                </span>{" "}
                طريقًا لغيره.
              </p>
              <span
                aria-hidden="true"
                style={{ width: "48px", height: "2px", background: "#F9B562", borderRadius: "2px" }}
              />
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.95", color: "#4F4562" }}>
                بدأنا من فجوة تعليمية خلّفتها سنوات الحرب في غزة. بدل ملاحقة الأعداد، اخترنا العمق: مجموعات صغيرة،
                ومرافقة حقيقية، وأثر يكبر من دفعة إلى دفعة.
              </p>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.95", color: "#4F4562" }}>
                نريد أن يصبح قبس مؤسسة مستقلة تصمّم برامج للطلاب والمعلّمين والأهالي والأطفال.
              </p>
            </div>
            <PhotoSlot
              id="home-1"
              label="صورة لطلاب يتعلّمون في لقاء قبس"
              style={{
                flex: "1 1 400px",
                aspectRatio: "5 / 4",
                borderRadius: "24px",
                background: "#E9DFF3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4B2E83",
                fontSize: "15px",
              }}
            />
          </div>
          <ul
            className="facts"
            style={{
              listStyle: "none",
              margin: "0",
              padding: "0",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              borderTop: "1px solid #EDE5DA",
            }}
          >
            {facts.map((f, fIndex) => (
              <li
                key={fIndex}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "18px",
                  padding: "32px 0 0",
                  paddingInlineEnd: "24px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'El Messiri', serif",
                    fontSize: "40px",
                    fontWeight: "600",
                    lineHeight: "1",
                    color: "#4B2E83",
                    minWidth: "44px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {f.big ? (
                    f.big
                  ) : (
                    <img src="/brand/flame.svg" alt="" aria-hidden="true" style={{ height: "40px", width: "auto" }} />
                  )}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontWeight: "700", fontSize: "16px", color: "#2A1E3A" }}>{f.title}</span>
                  <span style={{ fontSize: "15px", color: "#4F4562" }}>{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section id="journey" className="journey" style={{ background: "#F1EADF", padding: "120px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "64px" }}>
          <div
            className="headrow"
            style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 40px" }}
          >
            <h2
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontWeight: "600",
                fontSize: "clamp(26px, 2.6vw, 34px)",
                lineHeight: "1.2",
                color: "#4B2E83",
              }}
            >
              كيف تنتقل الشعلة
            </h2>
            <span
              aria-hidden="true"
              className="vrule"
              style={{ width: "1px", alignSelf: "stretch", background: "#E2D7C8" }}
            />
            <p style={{ margin: "0", maxWidth: "34ch", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              خمس محطات نمشيها مع كل دفعة، أيًّا كانت الفئة.
            </p>
          </div>
          <div
            className="jrow"
            data-progress="h"
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: "0 32px",
            }}
          >
            <div
              className="jline"
              aria-hidden="true"
              style={{ position: "absolute", top: "63px", right: "0", left: "0", height: "2px", background: "#DCCFEA" }}
            >
              <div className="jfill" style={{ position: "absolute", inset: "0", background: "#F9B562" }} />
            </div>
            {steps.map((s, sIndex) => (
              <Fragment key={sIndex}>
                <div data-step style={{ position: "relative", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div
                    style={{
                      height: "64px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "flex-start",
                      gap: "10px",
                    }}
                  >
                    <span className="jnum">{s.n}</span>
                    <span className="jdot" data-dot aria-hidden="true" />
                  </div>
                  <h3
                    style={{
                      margin: "22px 0 0",
                      fontFamily: "'El Messiri', serif",
                      fontSize: "21px",
                      fontWeight: "600",
                      color: "#2A1E3A",
                    }}
                  >
                    {s.title}
                  </h3>
                  <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.8", color: "#4F4562" }}>{s.text}</p>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>
      <section id="moments" style={{ padding: "120px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "48px" }}>
          <h2
            style={{
              margin: "0",
              fontFamily: "'El Messiri', serif",
              fontWeight: "600",
              fontSize: "clamp(26px, 2.6vw, 34px)",
              lineHeight: "1.2",
              color: "#4B2E83",
            }}
          >
            من لقاءاتنا
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "18px" }}>
            <PhotoSlot
              id="home-2"
              label="جلسة نشاط وجاهية"
              style={{
                flex: "2 1 460px",
                height: "540px",
                borderRadius: "24px",
                background: "#2E1B52",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#E4DCF2",
                fontSize: "16px",
              }}
            />
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "18px" }}>
              <PhotoSlot
                id="home-3"
                label="طالب يعرض مشروعه"
                style={{
                  flex: "1 1 260px",
                  minHeight: "260px",
                  borderRadius: "24px",
                  background: "#F9E3C4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#2A1E3A",
                  fontSize: "16px",
                }}
              />
              <PhotoSlot
                id="home-4"
                label="الفريق أثناء التحضير"
                style={{
                  flex: "1 1 260px",
                  minHeight: "260px",
                  borderRadius: "24px",
                  background: "#D6EFEC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#1D5F58",
                  fontSize: "16px",
                }}
              />
            </div>
          </div>
        </div>
      </section>
      <section id="programs" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "56px" }}>
          <div
            className="headrow"
            style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 40px" }}
          >
            <h2
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontWeight: "600",
                fontSize: "clamp(26px, 2.6vw, 34px)",
                lineHeight: "1.2",
                color: "#4B2E83",
              }}
            >
              لمن نصمّم برامجنا
            </h2>
            <span
              aria-hidden="true"
              className="vrule"
              style={{ width: "1px", alignSelf: "stretch", background: "#E2D7C8" }}
            />
            <p style={{ margin: "0", maxWidth: "40ch", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نبدأ بطلاب المدارس، ومنهم ينتقل القبس إلى من حولهم: المعلّمين والأهالي والأطفال.
            </p>
          </div>
          <ul
            className="aud"
            style={{
              listStyle: "none",
              margin: "0",
              padding: "0",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "20px",
            }}
          >
            {groups.map((g, gIndex) => (
              <li key={gIndex} style={{ display: "flex" }}>
                <Link href={g.href} className={g.live ? "audcard is-live" : "audcard"}>
                  <span
                    style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}
                  >
                    <img className="audflame" src="/brand/flame.svg" alt="" aria-hidden="true" />
                    <span className="audtag">{g.status}</span>
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "auto" }}>
                    <span className="audtitle">{g.title}</span>
                    <span className="audtext">{g.text}</span>
                  </span>
                  <span className="audmore">
                    {g.live ? "تعرّف على البرنامج" : "ترقّبوه"}
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M19 12H5M11 6l-6 6 6 6" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section
        id="partners"
        style={{ position: "relative", background: "#FAF5ED", color: "#2A1E3A", padding: "128px 40px" }}
      >
        <div
          style={{
            position: "relative",
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: "56px",
            alignItems: "center",
          }}
        >
          <div style={{ flex: "999 1 460px", display: "flex", flexDirection: "column", gap: "26px" }}>
            <h2
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontWeight: "600",
                fontSize: "clamp(26px, 2.6vw, 34px)",
                lineHeight: "1.25",
                textWrap: "balance",
                color: "#2A1E3A",
              }}
            >
              كن أنتَ من يُشعل{" "}
              <span style={{ color: "#4B2E83", boxShadow: "inset 0 -0.24em 0 #F9B562" }}>القبس القادم</span>
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.9", color: "#4F4562", maxWidth: "42ch" }}>
              مؤسسة تدعم، مكان يستضيف لقاءاتنا، أو مدرّب يشاركنا خبرته. كل شراكة تفتح دفعة جديدة.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", marginTop: "6px" }}>
              <a
                className="btn"
                href="/contact?as=partner#message"
                style={{
                  background: "#F9B562",
                  color: "#22133F",
                  padding: "17px 30px",
                  borderRadius: "999px",
                  fontWeight: "700",
                  fontSize: "17px",
                }}
              >
                ابدأ شراكة معنا
              </a>
              <a
                className="btn"
                href="#contact"
                style={{
                  border: "1px solid #4B2E83",
                  color: "#4B2E83",
                  padding: "16px 28px",
                  borderRadius: "999px",
                  fontWeight: "500",
                  fontSize: "17px",
                }}
              >
                حمّل الملف التعريفي
              </a>
            </div>
          </div>
          <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <PhotoSlot
              id="home-5"
              label="شعار الشريك"
              style={{
                width: "100%",
                height: "128px",
                borderRadius: "24px",
                background: "#FFFFFF",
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
                width: "100%",
                height: "128px",
                borderRadius: "24px",
                border: "1.5px dashed #C9B8E0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4B2E83",
                fontFamily: "'El Messiri', serif",
                fontSize: "19px",
                boxSizing: "border-box",
              }}
            >
              مكانك هنا
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
