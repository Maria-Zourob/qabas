import "./page.css";
import type { Metadata } from "next";
import { Fragment } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { content } from "@/content/team";

export const metadata: Metadata = {
  title: "فريقنا",
  description: "فريق قبس: أربعة شباب من غزة يحملون الشعلة الأولى، وباب الانضمام مفتوح لمن يريد أن يُشعل القبس القادم.",
  openGraph: {
    title: "فريقنا | قبس",
    description: "فريق قبس: أربعة شباب من غزة يحملون الشعلة الأولى، وباب الانضمام مفتوح لمن يريد أن يُشعل القبس القادم.",
  },
};

export default function TeamPage() {
  const { roles } = content;
  return (
    <div
      className="page page-team"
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
        <SiteHeader current="team" />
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
                  أربعة من غزة،
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s", color: "#4B2E83" }}>
                  يحملون الشعلة.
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
                بدأنا قبس بما نملك: وقتنا، وما تعلّمناه، وإيماننا بأن مجموعة صغيرة تكفي لتبدأ أثرًا كبيرًا.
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
                id="team-1"
                label="صورة جماعية للفريق أثناء العمل"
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
      <section id="members" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
                lineHeight: "1.25",
                color: "#4B2E83",
              }}
            >
              الفريق
            </h2>
            <span
              aria-hidden="true"
              className="vrule"
              style={{ width: "1px", alignSelf: "stretch", background: "#E2D7C8" }}
            />
            <p style={{ margin: "0", maxWidth: "40ch", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              فريق صغير يقسّم العمل بين تصميم البرامج والتدريب والتواصل.
            </p>
          </div>
          <div
            className="crew"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "32px",
              borderTop: "1px solid #E2D7C8",
              paddingTop: "40px",
            }}
          >
            <div className="member" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="team-2"
                  className="portrait"
                  label="صورة ماريا"
                  style={{
                    width: "100%",
                    aspectRatio: "3 / 4",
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
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600", color: "#2A1E3A" }}
                >
                  ماريا زعرب
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>قائدة المشروع</span>
              </div>
            </div>
            <div className="member" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="team-3"
                  className="portrait"
                  label="صورة عبد الرحمن"
                  style={{
                    width: "100%",
                    aspectRatio: "3 / 4",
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
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600", color: "#2A1E3A" }}
                >
                  عبد الرحمن شعت
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>مسؤول التواصل والشراكات</span>
              </div>
            </div>
            <div className="member" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="team-4"
                  className="portrait"
                  label="صورة فرح"
                  style={{
                    width: "100%",
                    aspectRatio: "3 / 4",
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
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600", color: "#2A1E3A" }}
                >
                  فرح طبل
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>مسؤولة البحث والبيانات</span>
              </div>
            </div>
            <div className="member" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ overflow: "hidden", borderRadius: "24px" }}>
                <PhotoSlot
                  id="team-5"
                  className="portrait"
                  label="صورة سارة"
                  style={{
                    width: "100%",
                    aspectRatio: "3 / 4",
                    background: "#F1EADF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#4B2E83",
                    fontSize: "15px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span
                  style={{ fontFamily: "'El Messiri', serif", fontSize: "19px", fontWeight: "600", color: "#2A1E3A" }}
                >
                  سارة عياش
                </span>
                <span style={{ fontSize: "16px", color: "#4F4562" }}>مسؤولة المادة التدريبية</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="join" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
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
              انضم إلى قبس
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نبحث عمّن يشاركنا الطريق، بساعات قليلة في الأسبوع.
            </p>
            <div style={{ display: "flex", marginTop: "8px" }}>
              <a
                className="btn"
                href="/contact?as=volunteer#message"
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
                انضم إلينا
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
            {roles.map((i, iIndex) => (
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
