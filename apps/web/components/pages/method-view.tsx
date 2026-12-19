"use client";

import { useEffect, useState } from "react";
import { Fragment } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PhotoSlot } from "@/components/photo-slot";
import { getContent } from "@/content/method";

export function MethodView() {
  const [active, setActive] = useState(0);

  // «من الاختيار إلى القيادة»: العمود الأيمن ثابت، والمرحلة التي في منتصف الشاشة تصير هي الفعّالة
  useEffect(() => {
    if (!window.matchMedia("(min-width: 900px)").matches) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>("#stages li[data-stage]"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.stage));
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const { fit, show0, show1, show2, show3, show4, skills, stages } = getContent(active, setActive);
  return (
    <div
      className="page page-method"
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
        <SiteHeader current="method" />
        <div style={{ padding: "48px 40px 104px" }}>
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
                  نتعلّم في البيت،
                </span>
                <span className="rise" style={{ display: "block", animationDelay: "0.22s", color: "#4B2E83" }}>
                  ونلتقي <span className="mark">لنصنع</span>.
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
                كل برنامج في قبس، أيًّا كانت الفئة، يمشي بإيقاع أسبوعي واحد: نشاهد في البيت، ونلتقي لنصنع معًا، وندوّن
                الرحلة في دفتر يرافق المشارك حتى النهاية.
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
                  href="#stages"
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
                  اكتشف المراحل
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
            <div style={{ flex: "1 1 440px", display: "flex", justifyContent: "center", minWidth: "0" }}>
              <div style={{ width: "600px", maxWidth: "100%" }}>
                <svg
                  viewBox="110 0 640 330"
                  style={{ width: "100%", height: "auto", display: "block", overflow: "visible", direction: "ltr" }}
                  role="img"
                  aria-label="شعلة قبس وإيقاع الأسبوع: نشاهد في البيت، نلتقي كل أسبوع، نصنع مشروعًا، وندوّن في دفتر النشاط"
                >
                  <defs>
                    <linearGradient id="mfg" gradientUnits="userSpaceOnUse" x1="0" y1="210" x2="0" y2="318">
                      <stop offset="0" stopColor="#fff" />
                      <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>
                    <mask id="mfm" maskUnits="userSpaceOnUse" x="150" y="0" width="600" height="340">
                      <rect x="150" y="0" width="600" height="340" fill="url(#mfg)" />
                    </mask>
                  </defs>
                  <g mask="url(#mfm)">
                    <path
                      className="tongue"
                      fillRule="evenodd"
                      d="M455.0 27.3 L449.7 33.7 L443.7 42.0 L440.0 47.7 L434.0 59.7 L431.7 66.3 L429.7 73.7 L429.7 75.0 L429.0 76.3 L428.3 84.0 L428.0 84.3 L428.3 94.7 L428.7 95.0 L428.7 97.3 L430.0 104.3 L433.0 114.0 L440.0 129.0 L449.7 144.0 L471.7 172.3 L474.0 176.0 L476.3 178.7 L484.7 191.3 L489.0 199.0 L493.3 208.0 L495.7 214.0 L497.0 219.0 L497.7 220.0 L498.0 222.3 L498.7 223.3 L499.0 226.0 L500.0 228.7 L500.0 230.3 L501.7 238.7 L501.7 243.0 L502.0 243.3 L501.7 261.7 L501.0 263.7 L500.7 268.0 L500.0 269.7 L500.0 271.7 L499.0 274.7 L498.7 277.3 L493.7 294.0 L488.7 305.3 L489.0 306.0 L489.7 306.0 L492.7 303.7 L500.0 296.3 L506.7 287.7 L511.7 279.7 L515.7 271.7 L518.7 264.0 L522.7 250.7 L523.0 247.7 L523.7 246.3 L524.0 242.0 L524.7 240.0 L524.7 237.7 L525.0 237.3 L525.0 234.3 L525.3 234.0 L525.3 231.0 L525.7 230.7 L525.7 217.3 L525.3 217.0 L524.7 206.3 L524.0 204.7 L523.7 200.7 L523.0 199.3 L523.0 197.7 L522.0 195.0 L521.7 192.0 L518.7 182.3 L514.3 171.7 L507.7 159.0 L499.0 145.7 L477.7 118.0 L476.0 116.3 L468.3 105.7 L461.0 93.7 L454.7 80.0 L452.0 71.0 L451.7 67.7 L450.7 63.7 L450.3 53.7 L450.7 53.3 L450.7 47.3 L451.7 43.3 L451.7 41.7 L452.7 39.3 L453.0 37.0 L455.0 30.7 L456.7 27.3 L456.7 26.3Z"
                      style={{ "--c": "#2DAA9E", animationDelay: ".4s" }}
                    />
                    <path
                      className="tongue"
                      fillRule="evenodd"
                      d="M423.0 131.3 L422.3 132.0 L419.7 137.7 L417.0 145.3 L416.7 148.3 L416.0 149.7 L415.3 156.7 L415.0 157.0 L415.0 166.3 L416.0 170.3 L416.0 173.3 L419.0 183.3 L423.0 191.7 L428.0 199.7 L434.7 208.0 L457.0 231.7 L461.0 236.7 L463.7 241.0 L467.0 245.3 L471.0 252.7 L473.7 259.3 L476.0 267.3 L476.0 269.0 L476.7 271.3 L476.7 275.3 L477.7 275.7 L481.0 268.7 L482.0 264.0 L482.7 262.7 L483.0 258.3 L483.7 256.3 L483.3 244.3 L481.7 235.7 L479.7 229.3 L473.7 217.0 L471.0 212.7 L468.0 209.0 L467.7 208.0 L457.7 195.7 L443.0 179.3 L436.7 170.7 L431.3 162.0 L425.7 148.0 L423.7 137.7 L423.7 131.7Z"
                      style={{ "--c": "#2DAA9E", animationDelay: "1.2s" }}
                    />
                    <path
                      className="tongue"
                      d="M429.0 33.0 L424.7 35.7 L409.3 48.7 L397.3 60.3 L388.7 69.7 L378.7 81.7 L369.7 93.7 L363.7 102.3 L355.0 116.3 L342.7 139.7 L336.0 155.0 L331.0 168.0 L326.7 181.7 L325.7 186.7 L325.0 188.0 L324.7 191.0 L324.0 192.3 L324.0 194.3 L323.0 197.3 L323.0 199.3 L322.0 203.3 L321.3 212.3 L321.0 212.7 L321.0 218.3 L320.7 218.7 L320.7 232.3 L321.0 232.7 L321.0 238.0 L321.3 238.3 L322.0 246.0 L325.0 258.3 L328.7 269.3 L333.0 279.0 L340.0 291.3 L350.7 305.7 L362.3 317.3 L367.7 322.0 L375.3 327.7 L379.7 330.3 L381.0 330.7 L380.3 329.0 L372.0 318.3 L371.7 317.3 L369.7 315.0 L366.7 310.3 L358.0 294.3 L354.0 285.0 L350.7 275.3 L350.7 274.3 L350.0 273.3 L349.7 270.7 L347.7 264.0 L347.7 262.3 L347.0 261.0 L346.7 256.7 L346.0 255.0 L345.7 250.0 L345.0 247.7 L345.0 244.3 L344.7 244.0 L344.7 224.7 L345.0 224.3 L345.0 220.3 L345.7 218.7 L346.0 214.0 L346.7 212.3 L346.7 210.0 L348.0 203.0 L350.3 194.0 L351.0 193.3 L351.7 193.7 L354.7 207.0 L359.0 219.0 L364.0 229.7 L367.7 235.7 L368.7 238.0 L378.7 253.0 L388.0 264.7 L425.0 306.3 L435.7 319.3 L442.7 328.7 L446.0 334.3 L448.7 337.7 L450.0 340.3 L453.0 344.7 L457.3 353.0 L457.3 353.7 L461.0 360.7 L463.3 366.3 L467.7 379.7 L468.0 382.7 L468.7 384.0 L469.0 387.0 L470.0 390.0 L470.0 392.0 L471.0 397.0 L471.0 401.0 L471.3 401.3 L471.0 420.0 L470.3 423.0 L470.0 429.0 L468.0 438.3 L467.3 439.7 L466.0 445.3 L460.7 460.3 L455.7 471.0 L449.3 482.0 L444.0 489.7 L443.7 490.7 L436.0 501.0 L427.0 511.7 L415.3 523.7 L405.7 532.0 L402.3 535.3 L402.7 536.0 L410.0 533.7 L420.0 528.7 L420.7 528.7 L429.0 524.3 L439.0 518.0 L447.3 511.7 L454.3 505.7 L463.0 497.0 L471.7 486.7 L477.0 479.0 L482.7 469.7 L487.3 460.0 L492.3 447.3 L495.7 437.0 L497.0 430.0 L497.7 428.7 L497.7 426.3 L498.3 424.7 L498.7 420.7 L499.3 418.7 L500.0 410.0 L500.3 409.7 L500.3 405.0 L500.7 404.7 L500.7 394.7 L500.3 394.3 L500.3 388.7 L500.0 388.3 L500.0 384.7 L499.7 384.3 L499.7 380.3 L499.0 378.3 L498.7 373.0 L497.7 370.0 L497.7 368.0 L497.0 366.3 L496.7 363.0 L496.0 361.7 L494.7 354.7 L490.7 342.0 L490.0 341.0 L488.7 336.3 L485.0 327.0 L480.3 317.0 L480.3 316.3 L471.7 299.7 L469.0 295.7 L467.0 291.7 L457.0 276.3 L438.0 250.7 L434.3 246.7 L419.7 228.0 L410.0 214.7 L399.0 197.0 L392.0 182.7 L388.7 173.3 L388.7 172.3 L388.0 171.3 L388.0 170.3 L385.7 163.0 L385.7 161.0 L384.7 157.3 L384.7 154.7 L384.0 152.7 L383.7 145.0 L383.3 144.7 L383.7 128.7 L384.0 128.3 L384.0 126.0 L384.7 124.0 L384.7 121.7 L385.7 118.3 L385.7 116.7 L386.7 114.0 L386.7 112.0 L387.7 109.3 L388.0 107.0 L388.7 106.0 L389.0 103.7 L389.7 102.7 L389.7 101.7 L393.7 90.7 L399.3 79.0 L399.3 78.3 L404.0 69.7 L411.0 58.0 L414.0 54.3 L422.0 42.7 L429.0 34.0Z"
                      style={{ "--c": "#F9B562", animationDelay: "2s" }}
                    />
                  </g>
                  <path className="lead" d="M472 44 L568 44" style={{ animationDelay: ".7s" }} />
                  <circle className="ldot" cx="472" cy="44" r="4" style={{ animationDelay: ".7s" }} />
                  <path className="lead" d="M434 196 L568 196" style={{ animationDelay: "1.5s" }} />
                  <circle className="ldot" cx="434" cy="196" r="4" style={{ animationDelay: "1.5s" }} />
                  <path className="lead" d="M360 112 L296 112" style={{ animationDelay: "2.3s" }} />
                  <circle className="ldot" cx="360" cy="112" r="4" style={{ animationDelay: "2.3s" }} />
                  <text className="tl" x="580" y="50" textAnchor="start" style={{ animationDelay: "0.9s" }}>
                    <tspan className="tl1" x="580">
                      نشاهد
                    </tspan>
                    <tspan className="tl2" x="580" dy="26">
                      محتوى قصير في البيت
                    </tspan>
                  </text>
                  <text className="tl" x="580" y="202" textAnchor="start" style={{ animationDelay: "1.7s" }}>
                    <tspan className="tl1" x="580">
                      نلتقي
                    </tspan>
                    <tspan className="tl2" x="580" dy="26">
                      لقاء وجاهي كل أسبوع
                    </tspan>
                  </text>
                  <text className="tl" x="286" y="118" textAnchor="end" style={{ animationDelay: "2.5s" }}>
                    <tspan className="tl1" x="286">
                      نصنع
                    </tspan>
                    <tspan className="tl2" x="286" dy="26">
                      مشروع يكبر كل أسبوع
                    </tspan>
                  </text>
                  <path className="lead" d="M326 226 L296 226" style={{ animationDelay: "2.8s" }} />
                  <circle className="ldot" cx="326" cy="226" r="4" style={{ animationDelay: "2.8s" }} />
                  <text className="tl" x="286" y="232" textAnchor="end" style={{ animationDelay: "3s" }}>
                    <tspan className="tl1" x="286">
                      ندوّن
                    </tspan>
                    <tspan className="tl2" x="286" dy="26">
                      دفتر نشاط يرافق كل خطوة
                    </tspan>
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="stages" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
            style={{ flex: "1 1 340px", maxWidth: "460px", display: "flex", flexDirection: "column", gap: "28px" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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
                من الاختيار إلى القيادة
              </h2>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
                خمس مراحل تمرّ بها كل دفعة، من أول مقابلة حتى تقود من بعدها.
              </p>
            </div>
            <div style={{ position: "relative" }}>
              {show0 && (
                <>
                  <PhotoSlot id="method-1"
                    className="swap"
                    label="صورة: مقابلة اختيار المشاركين"
                    style={{
                      width: "100%",
                      aspectRatio: "4 / 3",
                      borderRadius: "24px",
                      background: "#E9DFF3",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4B2E83",
                      fontSize: "15px",
                    }}
                  />
                </>
              )}
              {show1 && (
                <>
                  <PhotoSlot id="method-2"
                    className="swap"
                    label="صورة: لقاء وجاهي أسبوعي"
                    style={{
                      width: "100%",
                      aspectRatio: "4 / 3",
                      borderRadius: "24px",
                      background: "#F9E3C4",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4B2E83",
                      fontSize: "15px",
                    }}
                  />
                </>
              )}
              {show2 && (
                <>
                  <PhotoSlot id="method-3"
                    className="swap"
                    label="صورة: مشارك يبني مشروعه"
                    style={{
                      width: "100%",
                      aspectRatio: "4 / 3",
                      borderRadius: "24px",
                      background: "#D6EFEC",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4B2E83",
                      fontSize: "15px",
                    }}
                  />
                </>
              )}
              {show3 && (
                <>
                  <PhotoSlot id="method-4"
                    className="swap"
                    label="صورة: المسابقة الختامية"
                    style={{
                      width: "100%",
                      aspectRatio: "4 / 3",
                      borderRadius: "24px",
                      background: "#F1EADF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4B2E83",
                      fontSize: "15px",
                    }}
                  />
                </>
              )}
              {show4 && (
                <>
                  <PhotoSlot id="method-5"
                    className="swap"
                    label="صورة: قائد فريق يرافق الدفعة الجديدة"
                    style={{
                      width: "100%",
                      aspectRatio: "4 / 3",
                      borderRadius: "24px",
                      background: "#E9DFF3",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#4B2E83",
                      fontSize: "15px",
                    }}
                  />
                </>
              )}
            </div>
          </div>
          <ol
            style={{
              flex: "2 1 520px",
              margin: "0",
              padding: "0",
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              borderBottom: "1px solid #E2D7C8",
            }}
          >
            {stages.map((s, sIndex) => (
              <Fragment key={sIndex}>
                <li data-stage={sIndex} style={{ borderTop: "1px solid #E2D7C8" }}>
                  <button
                    className="stage"
                    type="button"
                    onMouseEnter={s.pick}
                    onFocus={s.pick}
                    onClick={s.pick}
                    aria-pressed={s.on}
                    style={{
                      width: "100%",
                      display: "flex",
                      gap: "24px",
                      alignItems: "flex-start",
                      padding: "28px 20px",
                      border: "none",
                      borderRadius: "16px",
                      background: s.bg,
                      textAlign: "right",
                      fontFamily: "'Tajawal', sans-serif",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        flex: "none",
                        width: "56px",
                        fontFamily: "'El Messiri', serif",
                        fontSize: "32px",
                        fontWeight: "600",
                        lineHeight: "1.1",
                        color: s.numc,
                      }}
                    >
                      {s.n}
                    </span>
                    <span style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span
                        style={{
                          fontFamily: "'El Messiri', serif",
                          fontSize: "21px",
                          fontWeight: "600",
                          color: "#2A1E3A",
                        }}
                      >
                        {s.title}
                      </span>
                      <span style={{ fontSize: "17px", lineHeight: "1.8", color: "#4F4562", maxWidth: "52ch" }}>
                        {s.text}
                      </span>
                    </span>
                  </button>
                </li>
              </Fragment>
            ))}
          </ol>
        </div>
      </section>
      <section id="learn" style={{ background: "#FAF5ED", padding: "120px 40px" }}>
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
          <div className="stick" style={{ flex: "1 1 300px", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "18px" }}>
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
              ما نبنيه في كل مشارك
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              تختلف البرامج باختلاف الفئة، لكنها كلها تبني المهارات نفسها.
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
            {skills.map((i, iIndex) => (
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
      <section id="gaza" style={{ background: "#FFFFFF", padding: "120px 40px" }}>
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
          <div className="stick" style={{ flex: "1 1 300px", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "18px" }}>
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
              مصمَّم لظروف غزة
            </h2>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.85", color: "#4F4562" }}>
              نبني كل برنامج على ما هو متاح فعلًا، لا على ما نتمنّاه.
            </p>
          </div>
          <div style={{ flex: "2 1 560px", display: "flex", flexDirection: "column", gap: "48px" }}>
            <PhotoSlot id="method-6"
              label="صورة من لقاء وجاهي: مشاركون مع دفاترهم"
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                borderRadius: "24px",
                background: "#F1EADF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#4F4562",
                fontSize: "16px",
              }}
            />
            <div
              className="pair"
              style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "40px 48px" }}
            >
              {fit.map((i, iIndex) => (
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
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
