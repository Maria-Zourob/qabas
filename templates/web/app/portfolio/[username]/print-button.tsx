"use client";
export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="mt-8 rounded-full bg-flame px-6 py-3 font-bold text-ink print:hidden">
      تحميل ملف الإنجاز PDF
    </button>
  );
}
