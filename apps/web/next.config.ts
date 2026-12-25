import type { NextConfig } from "next";

// رؤوس أمان لكل الصفحات: منع تضمين الموقع داخل مواقع أخرى (clickjacking)،
// منع تخمين نوع الملفات، وعدم إرسال روابط المنصة كاملة لمواقع خارجية.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // الحزم المشتركة داخل الـ monorepo مكتوبة بـ TypeScript مباشرة
  transpilePackages: ["@qabas/tokens", "@qabas/shared", "@qabas/api"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // صفحات المنصة لا تُخزَّن في ذاكرة المتصفح المشتركة ولا تظهر في محركات البحث
      ...["admin", "mentor", "student", "board", "account", "login"].map((area) => ({
        source: `/${area}/:path*`,
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
    ];
  },
};

export default nextConfig;
