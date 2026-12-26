import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qabas-seven.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    // صفحات المنصة (الإدارة والطلاب) لا تظهر في محركات البحث
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/mentor", "/student", "/board", "/account", "/certificate", "/login", "/api"] },
    sitemap: `${BASE}/sitemap.xml`,
  };
}
