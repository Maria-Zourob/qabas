import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/about";

export const metadata: Metadata = {
  title: "من نحن",
  description:
    "من نحن: فريق شبابي من غزة بدأ من فجوة تعليمية خلّفتها الحرب، ويصمّم برامج تقنية لمجموعات صغيرة يرافقها حتى تقود من بعدها.",
  openGraph: {
    title: "من نحن | قبس",
    description:
      "من نحن: فريق شبابي من غزة بدأ من فجوة تعليمية خلّفتها الحرب، ويصمّم برامج تقنية لمجموعات صغيرة يرافقها حتى تقود من بعدها.",
  },
};

export default function AboutPage() {
  const { horizon, values } = content;
  return (
    <div
      className="page page-about"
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
        <SiteHeader current="about" />
        <div style={{ padding: "72px 40px 112px" }}>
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
            <div style={{ flex: "1 1 460px", minWidth: "0", display: "flex", flexDirection: "column", gap: "26px" }}>
              <h1
                className="rise"
                style={{
                  margin: "0",
                  fontFamily: "'Tajawal', sans-serif",
                  fontSize: "18px",
                  fontWeight: "500",
                  color: "#4F4562",
                  animationDelay: "0.1s",
                }}
              >
                من نحن
              </h1>
              <div
                className="rise"
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: "14px",
                  color: "#4F4562",
                  fontSize: "17px",
                  animationDelay: "1.4s",
                }}
              >
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "21px", color: "#4B2E83" }}>قَبَس</span>
                <span>اسم</span>
                <span style={{ color: "#B3A6C9" }}>·</span>
                <span>جمعه أقباس</span>
              </div>
              <ol
                style={{
                  margin: "0",
                  padding: "0",
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "22px",
                }}
              >
                <li className="rise" style={{ display: "flex", gap: "18px", animationDelay: "1.6s" }}>
                  <span
                    style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", color: "#A35F0E", lineHeight: "1.6" }}
                  >
                    1
                  </span>
                  <span style={{ fontSize: "18px", lineHeight: "1.8", color: "#2A1E3A" }}>
                    شُعلةٌ من نارٍ، تُقتبَس من معظم النار.{" "}
                    <span style={{ color: "#6A5A8C", fontSize: "16px" }}>لسان العرب</span>
                  </span>
                </li>
                <li className="rise" style={{ display: "flex", gap: "18px", animationDelay: "1.8s" }}>
                  <span
                    style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", color: "#A35F0E", lineHeight: "1.6" }}
                  >
                    2
                  </span>
                  <span
                    style={{
                      fontFamily: "'El Messiri', serif",
                      fontSize: "clamp(26px, 2.6vw, 34px)",
                      lineHeight: "1.55",
                      color: "#4B2E83",
                    }}
                  >
                    عندنا: مجموعة صغيرة تتعلّم، ثم تُشعل غيرها.
                  </span>
                </li>
              </ol>
            </div>
            <div
              style={{
                flex: "1 1 420px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                minWidth: "0",
              }}
            >
              <div style={{ position: "relative", alignSelf: "center" }}>
                <img
                  className="reveal"
                  src="/brand/logo.svg"
                  alt="شعار مشروع قبس التعليمي"
                  style={{ display: "block", width: "clamp(240px, 30vw, 400px)", height: "auto" }}
                />
                <span
                  className="sweep"
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: "20%",
                    width: "4px",
                    height: "60%",
                    borderRadius: "4px",
                    background: "#F9B562",
                    boxShadow: "0 0 22px 6px rgba(249,181,98,0.6)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="why" style={{ background: "#FFFFFF", padding: "128px 40px" }}>
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            gap: "64px",
            alignItems: "center",
          }}
        >
          <div style={{ flex: "999 1 480px", display: "flex", flexDirection: "column", gap: "28px", minWidth: "0" }}>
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
              لماذا بدأنا
            </h2>
            <p
              style={{
                margin: "0",
                fontFamily: "'El Messiri', serif",
                fontSize: "clamp(20px, 1.8vw, 24px)",
                lineHeight: "1.7",
                color: "#2A1E3A",
                maxWidth: "30ch",
              }}
            >
              سنوات الحرب أبعدت كثيرًا من طلاب غزة عن الصفوف وعن الأجهزة.
            </p>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.95", color: "#4F4562", maxWidth: "50ch" }}>
              لم نرَ الحل في دورات كبيرة عابرة، بل في مرافقة قريبة لمجموعات صغيرة، تتعلّم التفكير والبرمجة بالصنع، ثم تكمل
              الطريق بنفسها وتأخذ معها من بعدها.
            </p>
          </div>
          <PhotoSlot
            id="about-1"
            label="صورة من غزة: طالب أمام جهاز"
            style={{
              flex: "1 1 380px",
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
      </section>
      <section id="vision" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "88px" }}>
          {/* الرؤية والرسالة: بطاقتان متجاورتان */}
          <div className="vm-grid">
            <article className="vm-card vm-vision">
              <span className="pattern vm-pattern" aria-hidden="true" />
              <span className="vm-label">
                <img src="/brand/flame.svg" alt="" aria-hidden="true" className="vm-flame" />
                رؤيتنا
              </span>
              <p className="vm-quote">
                أن يكون في كل حيٍّ من غزة <span className="qglow">قبسٌ</span> يُضيء من حوله.
              </p>
            </article>
            <article className="vm-card vm-mission">
              <span className="vm-label">رسالتنا</span>
              <p className="vm-text">
                نصمّم برامج تعليمية تقنية لمجموعات صغيرة مختارة، ونرافقها عن قرب حتى تصبح قادرة على قيادة من يأتي بعدها.
              </p>
              <span className="vm-chain" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </article>
          </div>

          {/* ما نؤمن به */}
          <div style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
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
                ما نؤمن به
              </h2>
              <span
                aria-hidden="true"
                className="vrule"
                style={{ width: "1px", alignSelf: "stretch", background: "#E2D7C8" }}
              />
              <p style={{ margin: "0", maxWidth: "38ch", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
                أربع قناعات تقود كل برنامج نصمّمه.
              </p>
            </div>
            <ul className="values">
              {values.map((v, vIndex) => (
                <li key={vIndex} className="value">
                  <span className="vflame-wrap" aria-hidden="true" style={{ ["--i" as string]: vIndex }}>
                    <img className="vflame" src="/brand/flame.svg" alt="" />
                  </span>
                  <h3 className="value-title">{v.title}</h3>
                  <p className="value-text">{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section id="team" style={{ background: "#FFFFFF", padding: "128px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "56px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: "24px",
            }}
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
              أربعة يحملون الشعلة الأولى
            </h2>
            <Link
              className="ulink"
              href="/team"
              style={{ color: "#4B2E83", fontSize: "17px", fontWeight: "700", padding: "10px 0" }}
            >
              تعرّف على الفريق ←
            </Link>
          </div>
          <div className="members">
            <div
              className="member"
              style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="about-2"
                  className="portrait"
                  label="صورة ماريا"
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 5",
                    background: "#E9DFF3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4B2E83",
                    fontSize: "15px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "20px", fontWeight: "600" }}>
                  ماريا زعرب
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>قائدة المشروع</span>
              </div>
            </div>
            <div
              className="member"
              style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="about-3"
                  className="portrait"
                  label="صورة عبد الرحمن"
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 5",
                    background: "#F9E3C4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#2A1E3A",
                    fontSize: "15px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "20px", fontWeight: "600" }}>
                  عبد الرحمن شعت
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>مسؤول التواصل والشراكات</span>
              </div>
            </div>
            <div
              className="member"
              style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="about-4"
                  className="portrait"
                  label="صورة فرح"
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 5",
                    background: "#D6EFEC",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#1D5F58",
                    fontSize: "15px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "20px", fontWeight: "600" }}>فرح طبل</span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>البحث والبيانات</span>
              </div>
            </div>
            <div
              className="member"
              style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="about-5"
                  className="portrait"
                  label="صورة سارة"
                  style={{
                    width: "100%",
                    aspectRatio: "4 / 5",
                    background: "#E9DFF3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4B2E83",
                    fontSize: "15px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontFamily: "'El Messiri', serif", fontSize: "20px", fontWeight: "600" }}>
                  سارة عياش
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>مسؤولة المادة التدريبية</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="horizon" className="horizon" style={{ background: "#F1EADF", padding: "128px 40px" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexWrap: "wrap", gap: "64px" }}>
          <div className="stick" style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "20px" }}>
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
              إلى أين نمضي
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.9", color: "#4F4562", maxWidth: "34ch" }}>
              نبدأ صغارًا عن قصد، ونكبر دفعةً بعد دفعة.
            </p>
          </div>
          <div
            className="timeline"
            data-progress="v"
            style={{
              position: "relative",
              flex: "2 1 520px",
              display: "flex",
              flexDirection: "column",
              gap: "56px",
              borderRight: "2px solid #DCCFEA",
              paddingRight: "40px",
            }}
          >
            <div
              className="hfill"
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "0",
                right: "-2px",
                width: "2px",
                height: "100%",
                background: "#F9B562",
              }}
            />
            {horizon.map((h, hIndex) => (
              <Fragment key={hIndex}>
                <div data-step style={{ position: "relative", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <span
                    className="tdot"
                    data-dot
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "-50px",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                    }}
                  />
                  <span className="twhen">{h.when}</span>
                  <h3
                    style={{
                      margin: "0",
                      fontFamily: "'El Messiri', serif",
                      fontSize: "clamp(21px, 2vw, 27px)",
                      fontWeight: "600",
                      color: "#2A1E3A",
                    }}
                  >
                    {h.title}
                  </h3>
                  <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562", maxWidth: "48ch" }}>
                    {h.text}
                  </p>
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
