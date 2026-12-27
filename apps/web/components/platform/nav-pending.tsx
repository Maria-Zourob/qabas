"use client";

// مؤشر صغير على رابط القائمة لحظة الضغط عليه — يعطي إحساسًا فوريًا بأن الصفحة في الطريق
import { useLinkStatus } from "next/link";

export function NavPending() {
  const { pending } = useLinkStatus();
  return <span className={`pf-nav-pending${pending ? " on" : ""}`} aria-hidden="true" />;
}
