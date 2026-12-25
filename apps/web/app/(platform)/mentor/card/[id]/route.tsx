// «بطاقة الأسبوع» لولي الأمر: صورة مربعة بتصميم قبس يرسلها المدرب على واتساب.
// محمية: الـ middleware يمنع غير الفريق من /mentor، وهنا نتأكد أن الطالب ضمن طلاب المدرب نفسه.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type React from "react";
import { DEMO, getCurrentUser, getInsightInput } from "@/lib/platform/data";
import { parentCard } from "@/lib/platform/insights";

export const runtime = "nodejs";
const root = process.cwd();
const font = (f: string) => readFile(join(root, "assets/og-fonts", f));
const svg = (b: Buffer) => `data:image/svg+xml;base64,${b.toString("base64")}`;

// Satori لا يرتّب الكلمات العربية من اليمين لليسار — نرتّبها نحن (سطر واحد)
// كل كلمة عنصر، والسطر row-reverse بمسافة ثابتة — أوضح من مسافات Satori غير المنتظمة
function Ar({ text, style }: { text: string; style?: React.CSSProperties }) {
  const size = Number(style?.fontSize ?? 28);
  // Satori يقيس كلمات El Messiri أعرض من رسمها، فنعوّض بهامش سالب؛ Tajawal مقاسها مضبوط
  const gap = style?.fontFamily === "El Messiri" ? -0.42 : 0.26;
  return (
    <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "baseline", ...style }}>
      {text.trim().split(/\s+/).map((w, i) => (
        <span key={i} style={{ marginLeft: i ? 0 : 0, marginRight: i ? Math.round(gap * size) : 0 }}>{w}</span>
      ))}
    </div>
  );
}
// الأرقام بخط منفصل (Satori لا يجد الأرقام داخل سياق عربي)
const Num = ({ children, style }: { children: string; style?: React.CSSProperties }) => (
  <span style={{ display: "flex", fontFamily: "Num", ...style }}>{children}</span>
);
const Check = ({ color, size = 40 }: { color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Dash = ({ color, size = 40 }: { color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
    <path d="M6 12h12" />
  </svg>
);
// حجم الخط حسب طول النص حتى يبقى على سطر واحد
const fit = (t: string, base: number, room: number) => Math.max(26, Math.min(base, Math.floor((room / Math.max(t.length, 1)) * 1.9)));

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = DEMO ? null : await getCurrentUser("mentor");
  if (!DEMO && (!me || (me.role !== "admin" && me.role !== "mentor"))) return new Response("ليست لديك صلاحية", { status: 403 });
  const input = await getInsightInput(DEMO ? "system" : me!);
  const c = parentCard(input, id);
  if (!c) return new Response("غير موجود", { status: 404 });

  const [messiriAr, messiriLa, tajawalAr, tajawalLa, logo, flame] = await Promise.all([
    font("el-messiri-arabic-600-normal.woff"),
    font("el-messiri-latin-600-normal.woff"),
    font("tajawal-arabic-500-normal.woff"),
    font("tajawal-latin-500-normal.woff"),
    readFile(join(root, "public/brand/logo-on-purple.svg")),
    readFile(join(root, "public/brand/flame.svg")),
  ]);

  const present = c.attendedThisWeek;
  const tile: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "space-between",
    padding: "30px 34px",
    borderRadius: 34,
    background: "#ffffff",
    boxShadow: "0 24px 40px -30px rgba(36,26,53,0.45)",
  };
  const label: React.CSSProperties = { fontSize: 28, color: "#6A5A8C" };

  const img = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#FAF5ED", fontFamily: "Tajawal" }}>
        {/* الرأس البنفسجي */}
        <div
          style={{
            display: "flex",
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "space-between",
            height: 300,
            padding: "0 70px",
            background: "linear-gradient(120deg, #5b3b98, #4B2E83 55%, #3d2370)",
            color: "#fff",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
            <Ar text="بطاقة الأسبوع" style={{ fontSize: 32, color: "#F9B562" }} />
            <Ar text={c.firstName} style={{ fontFamily: "El Messiri", fontSize: 104, lineHeight: 1.1 }} />
          </div>
          <img src={svg(logo)} width={150} height={150} style={{ objectFit: "contain" }} />
        </div>

        {/* الأسبوع */}
        <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 18, padding: "44px 70px 0" }}>
          <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 12, padding: "10px 24px", borderRadius: 999, background: "#ECE6F6", color: "#4B2E83", fontSize: 30 }}>
            <span>الأسبوع</span>
            <Num style={{ fontSize: 36 }}>{String(c.week?.number ?? "")}</Num>
          </div>
          {c.week && <Ar text={c.week.title} style={{ fontFamily: "El Messiri", fontSize: fit(c.week.title, 44, 560), color: "#2A1E3A" }} />}
        </div>

        {/* البلاطات */}
        <div style={{ display: "flex", flexDirection: "row-reverse", gap: 26, padding: "40px 70px 0", height: 300 }}>
          <div style={{ ...tile, width: 330 }}>
            <Ar text="الحضور" style={label} />
            <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 74,
                  height: 74,
                  borderRadius: 37,
                  background: present === false ? "#FBECEB" : "#E2F4F1",
                  color: present === false ? "#B42318" : "#1E7F75",
                  fontSize: 44,
                }}
              >
                {present === false ? <Dash color="#B42318" /> : <Check color="#1E7F75" />}
              </div>
              <Ar text={present === false ? "غياب" : present ? "حضور" : "لا جلسة"} style={{ fontFamily: "El Messiri", fontSize: 46, color: "#2A1E3A" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 10, fontSize: 26, color: "#6A5A8C" }}>
              <Ar text="منذ البداية" style={{ fontSize: 26 }} />
              <Num style={{ color: "#4B2E83", fontSize: 30, marginLeft: 4 }}>{`${c.attendance.attended} / ${c.attendance.total}`}</Num>
            </div>
          </div>
          <div style={{ ...tile, flex: 1 }}>
            <Ar text="لعبة الأسبوع" style={label} />
            {c.game ? (
              <Ar text={c.game.title} style={{ fontFamily: "El Messiri", fontSize: fit(c.game.title, 58, 520), color: "#4B2E83" }} />
            ) : (
              <Ar text="بانتظار التسليم" style={{ fontFamily: "El Messiri", fontSize: 46, color: "#B86E12" }} />
            )}
            <Ar
              text={c.game ? (c.game.status === "reviewed" ? "راجعها المدرب وأعجبته" : "تم التسليم وبانتظار المراجعة") : "التسليم متاح من حساب المنصة"}
              style={{ fontSize: 26, color: "#6A5A8C" }}
            />
          </div>
        </div>

        {/* الشعلات */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 18, margin: "26px 70px 0", padding: "28px 34px", borderRadius: 34, background: "#FFF6E8" }}>
          <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
            <Ar text="الشعلات" style={{ fontSize: 28, color: "#8A5410" }} />
            <Num style={{ fontSize: 32, color: "#8A5410" }}>{`${c.flames} / ${c.totalWeeks}`}</Num>
          </div>
          <div style={{ display: "flex", flexDirection: "row-reverse", gap: 22 }}>
            {Array.from({ length: Math.max(c.totalWeeks, 1) }, (_, i) => (
              <img key={i} src={svg(flame)} width={34} height={56} style={{ opacity: i < c.flames ? 1 : 0.18 }} />
            ))}
          </div>
        </div>

        {/* الذيل */}
        <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between", marginTop: "auto", padding: "0 70px 46px", fontSize: 26, color: "#8A7DA3" }}>
          <Ar text="كل أسبوع شعلة جديدة" style={{ color: "#C9741D" }} />
          <div style={{ display: "flex", flexDirection: "row-reverse", alignItems: "center", gap: 12 }}>
            <span>قبس</span>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: "#C9741D" }} />
            <span>غزة</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
      fonts: [
        { name: "El Messiri", data: messiriAr, weight: 600 },
        { name: "El Messiri", data: messiriLa, weight: 600 },
        { name: "Tajawal", data: tajawalAr, weight: 500 },
        { name: "Tajawal", data: tajawalLa, weight: 500 },
        { name: "Num", data: messiriLa, weight: 600 },
      ],
    },
  );
  const headers = new Headers(img.headers);
  headers.set("Cache-Control", "private, no-store");
  if (new URL(req.url).searchParams.has("download")) headers.set("Content-Disposition", `attachment; filename="qabas-week-${c.week?.number ?? ""}.png"`);
  return new Response(img.body, { headers, status: 200 });
}
