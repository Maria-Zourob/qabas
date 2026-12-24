"use client";

export function PrintButton() {
  return (
    <button className="im-btn" onClick={() => window.print()}>
      تنزيل التقرير (PDF)
    </button>
  );
}
