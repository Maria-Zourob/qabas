import type { Metadata } from "next";
import "./platform.css";

// صفحات المنصة لا تظهر في محركات البحث
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return children;
}
