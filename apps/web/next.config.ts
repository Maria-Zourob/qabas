import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // الحزم المشتركة داخل الـ monorepo مكتوبة بـ TypeScript مباشرة
  transpilePackages: ["@qabas/tokens", "@qabas/shared", "@qabas/api"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
