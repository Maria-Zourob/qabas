import type { Metadata } from "next";
import { AtRisk } from "@/components/platform/at-risk";
import { PageHead, PlatformShell } from "@/components/platform/shell";
import { getCurrentUser, getInsightInput } from "@/lib/platform/data";
import { digestText, weekDigest } from "@/lib/platform/insights";
import { DigestShare } from "./share";

export const metadata: Metadata = { title: "ملخص الأسبوع" };

const day = (x: Date) => x.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" });

export default async function DigestPage() {
  const me = (await getCurrentUser("admin"))!;
  const d = weekDigest(await getInsightInput(me));
  const tiles = [
    { label: "جلسات هذا الأسبوع", value: String(d.sessions) },
    { label: "نسبة الحضور", value: `${d.attendanceRate}%`, warn: d.sessions > 0 && d.attendanceRate < 70 },
    { label: "تسليمات جديدة", value: String(d.submitted) },
    { label: "تمت مراجعتها", value: String(d.reviewed) },
    { label: "بانتظار المراجعة", value: String(d.waitingReview), warn: d.waitingReview > 5 },
    { label: "متوسط تقييم التقارير", value: d.avgReportRating ? `${d.avgReportRating} من 5` : "—" },
  ];

  return (
    <PlatformShell role="admin" active="digest" user={{ name: me.full_name, avatar: me.avatar_url }}>
      <PageHead title="ملخص الأسبوع" text={`من ${day(d.from)} إلى ${day(d.to)} · يصل للفريق تلقائيًا كل خميس`} />

      <div className="dg-tiles">
        {tiles.map((t) => (
          <div key={t.label} className={`pf-card dg-tile${t.warn ? " warn" : ""}`}>
            <b>{t.value}</b>
            <span>{t.label}</span>
          </div>
        ))}
      </div>

      {d.groupsWithoutReport.length > 0 && (
        <div className="dg-alert" role="note">
          <b>بدون تقرير جلسة هذا الأسبوع:</b> {d.groupsWithoutReport.map((g) => g.name + (g.trainer ? ` (${g.trainer})` : "")).join("، ")}
        </div>
      )}

      <section className="pf-card" style={{ marginTop: 22 }}>
        <h2>المجموعات</h2>
        <div className="dg-groups">
          {d.perGroup.map((g) => (
            <div key={g.name} className="dg-group">
              <div className="dg-g-top">
                <b>{g.name}</b>
                <span>{g.sessions ? `${g.attendance}%` : "لا جلسة"}</span>
              </div>
              <div className="dg-bar" aria-hidden="true">
                <i style={{ width: `${g.sessions ? g.attendance : 0}%` }} />
              </div>
              <small>{g.size} طلاب · {g.sessions} جلسات هذا الأسبوع</small>
            </div>
          ))}
        </div>
      </section>

      <AtRisk risks={d.atRisk} from={me.full_name} showGroup />

      <DigestShare text={digestText(d)} />
    </PlatformShell>
  );
}
