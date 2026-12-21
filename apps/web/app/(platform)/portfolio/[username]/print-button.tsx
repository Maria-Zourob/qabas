"use client";
export function PrintButton() {
  return (
    <button type="button" className="pf-btn flame" onClick={() => window.print()}>
      تحميل PDF
    </button>
  );
}
