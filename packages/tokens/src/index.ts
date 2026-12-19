// هوية قبس — مصدر واحد للألوان والخطوط (الموقع عبر theme.css، والتطبيق لاحقًا عبر NativeWind)
export const colors = {
  purple: "#4B2E83",      // الأساس وخلفية الفوتر
  night: "#2E1B52",       // بنفسجي ليلي
  flame: "#F9B562",       // الشعلة والأزرار المهمة
  teal: "#2DAA9E",        // لمسات
  cream: "#FAF5ED",       // الخلفية
  ink: "#2A1E3A",         // النص
  inkMuted: "#4F4562",    // النص الثانوي
  white: "#FFFFFF",
} as const;

export const fonts = {
  heading: "El Messiri",
  body: "Tajawal",
} as const;

export const radii = { sm: 8, md: 14, lg: 24, full: 9999 } as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 40, "2xl": 64, "3xl": 96 } as const;

export type QabasColor = keyof typeof colors;
