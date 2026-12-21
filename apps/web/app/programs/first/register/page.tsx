import type { Metadata } from "next";
import Link from "next/link";
import { InterestForm } from "@/components/forms/interest-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "سجّل اهتمامك",
  description:
    "سجّل اهتمام طالب من الصف الثامن أو التاسع بالبرنامج الأول من قبس، ونتواصل مع ولي الأمر عند فتح باب التقديم.",
};

const points = [
  { title: "الصفّان 8 و9", text: "البرنامج مفتوح للطلاب والطالبات." },
  { title: "طلب ومقابلة", text: "نختار مجموعة صغيرة، 6 مشاركين كحدّ أقصى في كل مجموعة." },
  { title: "جوال في البيت", text: "يكفي جوال لمتابعة الفيديوهات وبناء اللعبة." },
];

export default function RegisterPage() {
  return (
    <div className="page page-register" dir="rtl" style={{ background: "#FAF5ED" }}>
      <section style={{ background: "#FAF5ED", paddingBottom: "120px" }}>
        <SiteHeader current="program1" />
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            padding: "24px 40px 0",
            display: "flex",
            flexWrap: "wrap",
            gap: "48px 72px",
            alignItems: "flex-start",
          }}
        >
          <div
            className="stick"
            style={{ flex: "1 1 320px", maxWidth: "440px", display: "flex", flexDirection: "column", gap: "22px" }}
          >
            <Link
              href="/programs/first"
              className="ulink"
              style={{ color: "#6A5A8C", fontSize: "15px", alignSelf: "flex-start" }}
            >
              ← البرنامج الأول
            </Link>
            <h1
              style={{
                margin: 0,
                fontFamily: "'El Messiri', serif",
                fontWeight: 600,
                fontSize: "clamp(32px, 3.6vw, 48px)",
                lineHeight: 1.25,
                color: "#2A1E3A",
              }}
            >
              سجّل اهتمامك
              <br />
              بالبرنامج الأول
            </h1>
            <p style={{ margin: 0, fontSize: "17px", lineHeight: 1.9, color: "#4F4562" }}>
              التقديم لم يُفتح بعد. اترك بيانات الطالب وولي الأمر، ونتواصل معكم أول ما يُفتح باب التقديم للدفعة الأولى.
            </p>
            <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, display: "flex", flexDirection: "column" }}>
              {points.map((p) => (
                <li
                  key={p.title}
                  style={{
                    display: "flex",
                    gap: "14px",
                    alignItems: "flex-start",
                    padding: "16px 0",
                    borderTop: "1px solid #E2D7C8",
                  }}
                >
                  <img
                    src="/brand/flame.svg"
                    alt=""
                    aria-hidden="true"
                    style={{ width: "16px", height: "auto", marginTop: "4px" }}
                  />
                  <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontWeight: 700, color: "#2A1E3A" }}>{p.title}</span>
                    <span style={{ fontSize: "15px", color: "#4F4562" }}>{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: "2 1 520px", minWidth: 0 }}>
            <InterestForm />
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
