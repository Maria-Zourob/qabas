"use client";
export function PrintButton() {
  return (
    <button type="button" className="ct-print" onClick={() => window.print()}>
      تحميل PDF
    </button>
  );
}
