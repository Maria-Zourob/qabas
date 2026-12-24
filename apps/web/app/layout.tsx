import type { Metadata, Viewport } from "next";
// الخطوط مستضافة داخل المشروع (بدون Google Fonts) — أسرع وتعمل حتى لو حُجب Google
import "@fontsource/el-messiri/400.css";
import "@fontsource/el-messiri/500.css";
import "@fontsource/el-messiri/600.css";
import "@fontsource/el-messiri/700.css";
import "@fontsource/tajawal/300.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://qabas-seven.vercel.app"),
  title: { default: "قبس", template: "%s | قبس" },
  description:
    "قبس فريق تعليمي من غزة، يصمّم برامج تقنية بمجموعات صغيرة ومرافقة قريبة، ليصبح كل مشارك قبسًا يُضيء من حوله.",
  icons: { icon: "/brand/flame.svg" },
  openGraph: { type: "website", locale: "ar_PS", siteName: "قبس" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FAF5ED" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        {children}
        <Reveal />
        {/* إحصائيات Vercel: بدون كوكيز. تُفعَّل من لوحة Vercel ← Analytics / Speed Insights */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
