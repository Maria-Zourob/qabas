import type { MetadataRoute } from "next";
import { LIVE } from "@/lib/platform/env";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qabas-seven.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/method", "/programs", "/programs/first", "/team", "/partners", "/contact"];
  // صفحة الأثر تدخل محركات البحث فقط لما تصير أرقامها حقيقية
  if (LIVE) pages.push("/impact");
  return pages.map((p) => ({
    url: `${BASE}${p}`,
    changeFrequency: "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
