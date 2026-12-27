import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/(platform)/actions";
import { DEMO } from "@/lib/platform/env";
import { Bell } from "./bell";
import { NavPending } from "./nav-pending";

type Role = "admin" | "mentor" | "student";

const I = (d: ReactNode) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

const ICONS = {
  home: I(<><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></>),
  inbox: I(<><path d="M4 13l2.5-7h11L20 13" /><path d="M4 13v6h16v-6h-5l-1.5 2h-3L9 13z" /></>),
  mail: I(<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7l8 6 8-6" /></>),
  users: I(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.5 5" /></>),
  review: I(<><path d="M5 4h10l4 4v12H5z" /><path d="M9 13l2 2 4-4" /></>),
  book: I(<><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M8 7h7" /></>),
  week: I(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  board: I(<><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="10" rx="1.5" /><rect x="17" y="4" width="4" height="13" rx="1.5" /></>),
  cert: I(<><rect x="3" y="4" width="18" height="12" rx="2" /><circle cx="12" cy="17" r="3" /><path d="M10.5 19.5L10 22l2-1 2 1-.5-2.5" /></>),
  session: I(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>),
  chart: I(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>),
  key: I(<><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3M15 8l2 2" /></>),
};

const NAV: Record<Role, { href: string; label: string; icon: ReactNode; key: string }[]> = {
  admin: [
    { key: "home", href: "/admin", label: "نظرة عامة", icon: ICONS.home },
    { key: "applications", href: "/admin/applications", label: "طلبات التسجيل", icon: ICONS.inbox },
    { key: "messages", href: "/admin/messages", label: "الرسائل", icon: ICONS.mail },
    { key: "students", href: "/admin/students", label: "الطلاب والمجموعات", icon: ICONS.users },
    { key: "board", href: "/board", label: "لوحة العمل", icon: ICONS.board },
    { key: "weeks", href: "/admin/weeks", label: "الأسابيع والمهام", icon: ICONS.week },
    { key: "certificates", href: "/admin/certificates", label: "الشهادات", icon: ICONS.cert },
    { key: "digest", href: "/admin/digest", label: "ملخص الأسبوع", icon: ICONS.chart },
  ],
  mentor: [
    { key: "home", href: "/mentor", label: "مجموعتي", icon: ICONS.users },
    { key: "session", href: "/mentor/session", label: "وضع الجلسة", icon: ICONS.session },
    { key: "review", href: "/mentor#review", label: "تسليمات الطلاب", icon: ICONS.review },
    { key: "board", href: "/board?as=mentor", label: "لوحة العمل", icon: ICONS.board },
  ],
  student: [
    { key: "home", href: "/student", label: "رحلتي", icon: ICONS.week },
    { key: "portfolio", href: "/portfolio/", label: "ملف إنجازي", icon: ICONS.book },
  ],
};
const ACCOUNT = { key: "account", href: "/account", label: "حسابي", icon: ICONS.key };

const ROLE_LABEL: Record<Role, string> = { admin: "الإدارة", mentor: "مدرب", student: "طالب" };

export function Avatar({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) {
  return (
    <span className="pf-avatar" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {src ? <img src={src} alt="" /> : name.trim().charAt(0)}
    </span>
  );
}

export function PlatformShell({
  role,
  active,
  user,
  counts,
  children,
}: {
  role: Role;
  active: string;
  user: { name: string; avatar?: string | null; username?: string | null };
  counts?: Record<string, number>;
  children: ReactNode;
}) {
  return (
    <div className="pf" dir="rtl">
      <aside className="pf-side">
        <div className="pf-top">
          <Link href="/" className="pf-brand" aria-label="موقع قبس">
          <img src="/brand/logo-mark.svg" alt="قبس" />
          <span>
            <b>منصة قبس</b>
            {ROLE_LABEL[role]}
          </span>
        </Link>
          <Bell role={role} />
        </div>
        <nav className="pf-nav" aria-label="قائمة المنصة">
          {[...NAV[role], ACCOUNT].map((n) => (
            <Link key={n.key} href={n.key === "portfolio" ? `/portfolio/${user.username ?? ""}` : n.href} aria-current={n.key === active ? "page" : undefined}>
              {n.icon}
              {n.label}
              {counts?.[n.key] ? <span className="count">{counts[n.key]}</span> : null}
              <NavPending />
            </Link>
          ))}
        </nav>
        <div className="pf-user">
          <Avatar name={user.name} src={user.avatar} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{user.name}</div>
            <small>{ROLE_LABEL[role]}</small>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="pf-logout">
              خروج
            </button>
          </form>
        </div>
      </aside>
      <main className="pf-main">
        {DEMO && (
          <div className="pf-demo" role="note">
            <img src="/brand/flame.svg" alt="" aria-hidden="true" style={{ width: 14, height: "auto" }} />
            وضع تجريبي: البيانات هنا وهمية للمعاينة فقط، وتصير حقيقية بعد تفعيل المنصة (SETUP.md — الخطوة 7).
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export function PageHead({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <header className="pf-head">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {action}
    </header>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  accepted: "مقبول",
  waitlisted: "قائمة انتظار",
  rejected: "غير مقبول",
  submitted: "بانتظار المراجعة",
  needs_changes: "يحتاج تعديل",
  reviewed: "تمت المراجعة",
};

export function Badge({ status }: { status: string }) {
  return <span className={`pf-badge b-${status}`}>{STATUS_LABEL[status] ?? status}</span>;
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" });

export const waLink = (phone: string, text?: string) => {
  const p = phone.replace(/[^\d]/g, "").replace(/^0/, "970");
  return `https://wa.me/${p}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};
