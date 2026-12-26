"use client";

import { reportCsv, type MonthReport } from "@/lib/platform/board-report";

export function ReportActions({ report, label }: { report: MonthReport; label: string }) {
  function download() {
    const blob = new Blob([reportCsv(report)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `qabas-sessions-${report.month}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <div className="rp-acts">
      <button className="pf-btn" onClick={download} disabled={!report.rows.length} title={`جلسات ${label} بصيغة تفتح في Excel`}>
        تنزيل Excel
      </button>
      <button className="pf-btn primary" onClick={() => window.print()}>طباعة / PDF</button>
    </div>
  );
}
