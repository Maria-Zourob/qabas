// صور الموقع — كل مكان صورة في التصميم له سطر هنا.
// 1) ضعي الصورة في apps/web/public/photos/  (يفضّل WebP أو JPG، عرض 1600px كحد أقصى)
// 2) اكتبي اسمها في src، مثل:  src: "/photos/home-why.webp"
// إذا بقي src فارغًا يظهر المربع البنفسجي مع وصف الصورة المطلوبة.

export const PHOTOS: Record<string, { page: string; section: string; label: string; src: string }> = {
  "home-1": { page: "الرئيسية", section: "لماذا «قبس»؟", label: "صورة لطلاب يتعلّمون في لقاء قبس", src: "/photos/home-why.jpg" },
  "home-2": { page: "الرئيسية", section: "من لقاءاتنا", label: "جلسة نشاط وجاهية", src: "/photos/home-session.jpg" },
  "home-3": { page: "الرئيسية", section: "من لقاءاتنا", label: "طالب يعرض مشروعه", src: "/photos/home-project.jpg" },
  "home-4": { page: "الرئيسية", section: "من لقاءاتنا", label: "الفريق أثناء التحضير", src: "/photos/home-team.jpg" },
  "home-5": { page: "الرئيسية", section: "كن أنتَ من يُشعل القبس القادم", label: "شعار الشريك", src: "" },
  "about-1": { page: "من نحن", section: "لماذا بدأنا", label: "صورة من غزة: طالب أمام جهاز", src: "/photos/1whous.jpg" },
  "about-2": { page: "من نحن", section: "أربعة يحملون الشعلة الأولى", label: "صورة ماريا", src: "/photos/maria.jpg" },
  "about-3": { page: "من نحن", section: "أربعة يحملون الشعلة الأولى", label: "صورة عبد الرحمن", src: "/photos/abdulrahman.jpg" },
  "about-4": { page: "من نحن", section: "أربعة يحملون الشعلة الأولى", label: "صورة فرح", src: "/photos/farah.jpg" },
  "about-5": { page: "من نحن", section: "أربعة يحملون الشعلة الأولى", label: "صورة سارة", src: "/photos/sara.jpg" },
  "method-1": { page: "منهجيتنا", section: "من الاختيار إلى القيادة", label: "صورة: مقابلة اختيار المشاركين", src: "/photos/1approach.jpg" },
  "method-2": { page: "منهجيتنا", section: "من الاختيار إلى القيادة", label: "صورة: لقاء وجاهي أسبوعي", src: "/photos/2approach.jpg" },
  "method-3": { page: "منهجيتنا", section: "من الاختيار إلى القيادة", label: "صورة: مشارك يبني مشروعه", src: "/photos/3approach.jpg" },
  "method-4": { page: "منهجيتنا", section: "من الاختيار إلى القيادة", label: "صورة: المسابقة الختامية", src: "/photos/4approach.jpg" },
  "method-5": { page: "منهجيتنا", section: "من الاختيار إلى القيادة", label: "صورة: قائد فريق يرافق الدفعة الجديدة", src: "/photos/5approach.jpg" },
  "method-6": { page: "منهجيتنا", section: "مصمَّم لظروف غزة", label: "صورة من لقاء وجاهي: مشاركون مع دفاترهم", src: "/photos/6approach.jpg" },
  "programs-1": { page: "برامجنا", section: "الواجهة", label: "صورة: لقاء وجاهي مع طلاب البرنامج الأول", src: "/photos/ourprograms.jpg" },
  "first-1": { page: "البرنامج الأول", section: "الواجهة", label: "صورة: مشارك يبني لعبته على الجوال", src: "/photos/firstprogram.jpg" },
  "team-1": { page: "فريقنا", section: "الواجهة", label: "صورة جماعية للفريق أثناء العمل", src: "" },
  "team-2": { page: "فريقنا", section: "الفريق", label: "صورة ماريا", src: "/photos/maria.jpg" },
  "team-3": { page: "فريقنا", section: "الفريق", label: "صورة عبد الرحمن", src: "/photos/abdulrahman.jpg" },
  "team-4": { page: "فريقنا", section: "الفريق", label: "صورة فرح", src: "/photos/farah.jpg" },
  "team-5": { page: "فريقنا", section: "الفريق", label: "صورة سارة", src: "/photos/sara.jpg" },
  "partners-1": { page: "شركاؤنا", section: "الواجهة", label: "صورة: لقاء الفريق مع شريك", src: "" },
  "partners-2": { page: "شركاؤنا", section: "شركاؤنا", label: "شعار شريك الدفعة الأولى", src: "" },
  "contact-1": { page: "تواصل معنا", section: "الواجهة", label: "صورة: الفريق في لقاء مع الطلاب", src: "" },
};
