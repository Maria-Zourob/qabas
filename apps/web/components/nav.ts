// روابط الموقع — مصدر واحد للهيدر والفوتر وقائمة الجوال
export type PageKey = "home" | "about" | "method" | "programs" | "program1" | "team" | "partners" | "contact";

export const NAV = [
  { key: "about", label: "من نحن", href: "/about" },
  { key: "method", label: "منهجيتنا", href: "/method" },
  { key: "programs", label: "برامجنا", href: "/programs" },
  { key: "team", label: "فريقنا", href: "/team" },
  { key: "partners", label: "شركاؤنا", href: "/partners" },
] as const;

// بيانات ناقصة من الفريق — غيّريها هنا مرة واحدة فتتغيّر في كل الصفحات
export const SITE = {
  email: "", // مثال: hello@qabas.ps
  emailLabel: "[البريد الإلكتروني لقبس]",
  whatsapp: "", // مثال: 970590000000
  social: {
    instagram: "",
    facebook: "",
    linkedin: "",
  },
  location: "غزة، فلسطين",
};
