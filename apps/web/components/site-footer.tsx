import Link from "next/link";
import { NAV, SITE } from "./nav";

const footerLinks = [...NAV.filter((n) => n.key !== "team"), { key: "games", label: "ألعاب طلابنا", href: "/games" }];

// التخطيط كله في globals.css (قسم «الفوتر»): شبكة على الشاشات العريضة، وكل شيء في المنتصف على الجوال
export function SiteFooter() {
  const social = [
    { label: "إنستغرام", href: SITE.social.instagram },
    { label: "فيسبوك", href: SITE.social.facebook },
    { label: "لينكدإن", href: SITE.social.linkedin },
  ];
  const ext = (href: string) => (href ? { href, target: "_blank", rel: "noopener noreferrer" } : { href: "/contact" });

  return (
    <footer id="contact" className="site-footer">
      <div className="pattern ft-pattern" aria-hidden="true" />
      <div className="ft-inner">
        <div className="ft-cta">
          <h2>
            عندك فكرة، مكان،
            <br />
            أو وقت تشاركنا إيّاه؟
          </h2>
          <div className="ft-actions">
            <Link className="btn ft-btn" href="/contact">
              راسل فريق قبس
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E1138" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </Link>
            {/* الإيميل يظهر فقط لما يُضاف في components/nav.ts */}
            {SITE.email && (
              <a className="ulink ft-mail" href={`mailto:${SITE.email}`} dir="ltr">
                {SITE.email}
              </a>
            )}
          </div>
        </div>

        <div className="ft-nav">
          <img className="ft-logo" src="/brand/logo-on-purple.svg" alt="شعار مشروع قبس التعليمي" />
          <nav className="ft-col" aria-label="روابط الموقع">
            <span className="ft-h">الموقع</span>
            {footerLinks.map((l) => (
              <Link key={l.key} className="ulink" href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ft-col">
            <span className="ft-h">تابعنا</span>
            {social.map((s) => (
              <a key={s.label} className="ulink" {...ext(s.href)}>
                {s.label}
              </a>
            ))}
          </div>
          <div className="ft-col">
            <span className="ft-h">أين نحن</span>
            <span>{SITE.location}</span>
          </div>
        </div>

        <div className="ft-bottom">
          <span>© {new Date().getFullYear()} قبس. جميع الحقوق محفوظة.</span>
          <span>صُنع بحبّ في غزّة</span>
        </div>
      </div>
    </footer>
  );
}
