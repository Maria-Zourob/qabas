import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getBoard, getCurrentUser } from "@/lib/platform/data";
import { monthLabel, monthReport, reportMonths, shiftMonth } from "@/lib/platform/board-report";
import { ReportActions } from "./actions";
import "./report.css";

export const metadata: Metadata = { title: "تقرير الجلسات الشهري" };

type Props = { searchParams: Promise<{ month?: string }> };

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("ar-EG-u-nu-latn", { weekday: "short", day: "numeric", month: "short" });

export default async function ReportPage({ searchParams }: Props) {
  const me = (await getCurrentUser("admin"))!;
  if (me.role !== "admin") redirect("/board");
  const board = await getBoard(me);
  const months = reportMonths(board);
  const asked = (await searchParams).month;
  const month = asked && /^\d{4}-\d{2}$/.test(asked) ? asked : months[0];
  const r = monthReport(board, month);
  const t = r.totals;

  const tiles = [
    { v: t.reports, l: "تقرير جلسة" },
    { v: t.avgAttendance != null ? `${t.avgAttendance}%` : "—", l: "متوسط الحضور" },
    { v: t.avgRating != null ? `${t.avgRating} من 5` : "—", l: "متوسط التقييم" },
    { v: t.reports ? `${t.onTimeRate}%` : "—", l: "تقارير في موعدها", warn: t.reports > 0 && t.onTimeRate < 70 },
    { v: t.waiting, l: "بانتظار الاعتماد", warn: t.waiting > 0 },
    { v: t.photos, l: "صورة من الجلسات" },
  ];

  return (
    <PlatformShell role="admin" active="board" user={{ name: me.full_name, avatar: me.avatar_url }}>
      <PageHead
        title="تقرير الجلسات الشهري"
        text="كل تقارير الجلسات لشهر واحد: الحضور، التقييم، والالتزام بالمواعيد — جاهز للتنزيل أو الطباعة."
        action={<Link href="/board" className="pf-btn sm ghost">← لوحة العمل</Link>}
      />

      <div className="rp-bar">
        <nav className="rp-month" aria-label="اختيار الشهر">
          <Link href={`/board/report?month=${shiftMonth(month, -1)}`} className="pf-btn sm" aria-label="الشهر السابق">→</Link>
          <b>{monthLabel(month)}</b>
          <Link href={`/board/report?month=${shiftMonth(month, 1)}`} className="pf-btn sm" aria-label="الشهر التالي">←</Link>
        </nav>
        <ReportActions report={r} label={monthLabel(month)} />
      </div>

      <p className="rp-print-title">قبس · تقرير الجلسات — {monthLabel(month)}</p>

      <div className="rp-tiles">
        {tiles.map((x) => (
          <div key={x.l} className={`pf-card rp-tile${x.warn ? " warn" : ""}`}>
            <b>{x.v}</b>
            <span>{x.l}</span>
          </div>
        ))}
      </div>

      {!r.rows.length ? (
        <div className="pf-card pf-empty">لا تقارير جلسات في {monthLabel(month)}.</div>
      ) : (
        <>
          <section className="pf-card">
            <h2>حسب المدرب</h2>
            <div className="pf-table-wrap">
              <table className="pf-table">
                <thead>
                  <tr>
                    <th>المدرب</th>
                    <th>التقارير</th>
                    <th>متوسط الحضور</th>
                    <th>متوسط التقييم</th>
                    <th>في الموعد</th>
                    <th>بانتظار الاعتماد</th>
                  </tr>
                </thead>
                <tbody>
                  {r.perTrainer.map((p) => (
                    <tr key={p.id}>
                      <td><b>{p.name}</b></td>
                      <td>{p.reports}</td>
                      <td><Meter v={p.avgAttendance} /></td>
                      <td>{p.avgRating != null ? `${p.avgRating} من 5` : "—"}</td>
                      <td className={p.onTimeRate < 70 ? "rp-warn" : ""}>{p.onTimeRate}%</td>
                      <td>{p.waiting || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="pf-card">
            <h2>كل الجلسات <small className="pf-muted">{r.rows.length}</small></h2>
            <div className="pf-table-wrap">
              <table className="pf-table rp-sessions">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>المجموعة</th>
                    <th>المدرب</th>
                    <th>الأسبوع</th>
                    <th>الحضور</th>
                    <th>التقييم</th>
                    <th>الحالة</th>
                    <th>الموعد</th>
                  </tr>
                </thead>
                <tbody>
                  {r.rows.map((x) => (
                    <tr key={x.id}>
                      <td>{fmt(x.date)}</td>
                      <td>{x.group}</td>
                      <td>{x.trainer}</td>
                      <td>{x.week}</td>
                      <td>
                        <span className="rp-att">{x.present}/{x.groupSize}</span> <Meter v={x.attendance} />
                      </td>
                      <td className="rp-nowrap">{x.rating ? `${x.rating} من 5` : "—"}</td>
                      <td><span className={`pf-badge rp-s-${x.status}`}>{x.statusLabel}</span></td>
                      <td className={x.onTime ? "" : "rp-warn"}>{x.onTime ? "✓" : `+${x.lateDays} يوم`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </PlatformShell>
  );
}

function Meter({ v }: { v: number | null }) {
  if (v == null) return <>—</>;
  return (
    <span className="rp-meter" title={`${v}%`}>
      <i>
        <u style={{ width: `${v}%` }} className={v < 60 ? "low" : ""} />
      </i>
      <em>{v}%</em>
    </span>
  );
}
