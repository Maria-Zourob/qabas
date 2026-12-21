// صورة المعاينة لما ينبعت رابط ملف الإنجاز على واتساب أو فيسبوك: غلاف الكتاب باسم الطالب
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type React from "react";
import { getPortfolio } from "@/lib/platform/data";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ملف إنجاز من قبس";

const root = process.cwd();

// محرّك الصور (Satori) يشكّل الحروف العربية لكنه لا يرتّب الكلمات من اليمين لليسار،
// فنرتّبها نحن: كل كلمة عنصر، والسطر flex معكوس. ونكتب الأعداد بالحروف (بدون أرقام أو رموز).
function Ar({ text, style }: { text: string; style?: React.CSSProperties }) {
  // سطر واحد: نعكس ترتيب الكلمات فقط (الحروف داخل كل كلمة تتشكّل صحيحة)
  return <div style={{ display: "flex", ...style }}>{text.trim().split(/\s+/).reverse().join(" ")}</div>;
}

const COUNT = ["", "لعبة واحدة", "لعبتان", "ثلاث ألعاب", "أربع ألعاب", "خمس ألعاب", "ست ألعاب", "سبع ألعاب", "ثماني ألعاب", "تسع ألعاب", "عشر ألعاب"];
const font = (f: string) => readFile(join(root, "assets/og-fonts", f));

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const p = await getPortfolio((await params).username);
  // الاسم الأول فقط للعامة (الاسم الكامل لا يظهر إلا للطالب ومرشده والإدارة)
  const name = p?.first_name ?? "طالب من قبس";
  const count = p?.items.length ?? 0;
  const [messiriAr, messiriLa, tajawalAr, tajawalLa, logo, flame] = await Promise.all([
    font("el-messiri-arabic-600-normal.woff"),
    font("el-messiri-latin-600-normal.woff"),
    font("tajawal-arabic-500-normal.woff"),
    font("tajawal-latin-500-normal.woff"),
    readFile(join(root, "public/brand/logo-on-purple.svg")),
    readFile(join(root, "public/brand/flame.svg")),
  ]);
  const svg = (b: Buffer) => `data:image/svg+xml;base64,${b.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        dir="rtl"
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 72,
          background: "linear-gradient(135deg, #f6efe3, #e6d9c4)",
          fontFamily: "Tajawal",
        }}
      >
        {/* الكتاب */}
        <div
          style={{
            width: 330,
            height: 460,
            borderRadius: "22px 6px 6px 22px",
            background: "linear-gradient(115deg, #5b3b98, #4b2e83 45%, #3d2370)",
            boxShadow: "0 40px 60px -30px rgba(36,26,53,0.6)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "44px 30px",
            color: "#fff",
            border: "2px solid rgba(249,181,98,0.35)",
          }}
        >
          <img src={svg(logo)} width={110} height={110} style={{ objectFit: "contain" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <Ar text="ملف إنجاز" style={{ color: "#F9B562", fontSize: 22 }} />
            <Ar text={name} style={{ fontFamily: "El Messiri", fontSize: 52, lineHeight: 1.2, justifyContent: "center" }} />
          </div>
          <div style={{ display: "flex", gap: 10, height: 30 }}>
            {Array.from({ length: Math.min(count, 8) }, (_, i) => (
              <img key={i} src={svg(flame)} width={18} height={30} />
            ))}
          </div>
        </div>
        {/* النص */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14, width: 600 }}>
          <Ar text={`ألعاب ${name} في قبس`} style={{ fontFamily: "El Messiri", fontSize: 54, color: "#4B2E83", lineHeight: 1.25 }} />
          <Ar
            text={count ? `${COUNT[Math.min(count, 10)]} بناها خطوة بخطوة` : "كتاب يكبر مع كل أسبوع"}
            style={{ fontSize: 30, color: "#4F4562", lineHeight: 1.6 }}
          />
          <Ar text="افتح الكتاب وجرّب الألعاب" style={{ fontSize: 30, color: "#4F4562", lineHeight: 1.6 }} />
          <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 12, fontSize: 24, color: "#C9741D" }}>
            <span>قبس</span>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: "#C9741D" }} />
            <span>غزة</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "El Messiri", data: messiriAr, weight: 600 },
        { name: "El Messiri", data: messiriLa, weight: 600 },
        { name: "Tajawal", data: tajawalAr, weight: 500 },
        { name: "Tajawal", data: tajawalLa, weight: 500 },
      ],
    },
  );
}
