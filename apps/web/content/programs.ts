// محتوى صفحة programs — عدّلي النصوص هنا، لا داخل الصفحة.
// لاحقًا يمكن أن يأتي هذا المحتوى من قاعدة البيانات بنفس الشكل.
export const content = (() => {
  const live = { color: "#4B2E83", tagBg: "#F9B562", tagFg: "#1E1138", tag: "التسجيل قريبًا" };
  const soon = { color: "#2A1E3A", tagBg: "#F1EADF", tagFg: "#4B2E83", tag: "قيد التصميم" };
  const programs = [
    Object.assign(
      {
        title: "[اسم البرنامج] · طلاب الصفين 8 و9",
        text: "برمجة وتفكير منطقي، يبني فيه كل مشارك لعبته الخاصة.",
        href: "/programs/first",
      },
      live,
    ),
    Object.assign({ title: "برنامج المعلّمين", text: "أدوات التعليم التقني الحديثة داخل الصف.", href: "#list" }, soon),
    Object.assign({ title: "برنامج الأهالي", text: "كيف يرافق الأهل أبناءهم في رحلتهم التقنية.", href: "#list" }, soon),
    Object.assign({ title: "برنامج الأطفال", text: "بداية مبكرة مع الإبداع وحلّ المشكلات.", href: "#list" }, soon),
  ];
  const common = [
    { title: "مجموعات صغيرة", text: "لا تتجاوز المجموعة 6 مشاركين، نختارهم بطلب ومقابلة." },
    { title: "إيقاع أسبوعي", text: "محتوى في البيت، ولقاء وجاهي نصنع فيه معًا." },
    { title: "مشروع لكل مشارك", text: "ينتهي كل برنامج بشيء صنعه المشارك بيده." },
    { title: "قادة لكل دفعة", text: "قائد كل فريق يرافق الدفعة التالية." },
  ];
  return { programs, common };
})();
