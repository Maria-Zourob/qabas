import type { Metadata } from "next";
import { Avatar, PageHead, PlatformShell } from "@/components/platform/shell";
import Link from "next/link";
import { AtRisk } from "@/components/platform/at-risk";
import { getCurrentUser, getInsightInput, listGroups, listStudentsForMentor, listSubmissionsForMentor, listWeeks } from "@/lib/platform/data";
import { parentCard, parentMessage, studentsAtRisk } from "@/lib/platform/insights";
import { WeekCards } from "./cards";
import { ReviewBoard } from "./review";

export const metadata: Metadata = { title: "لوحة المدرب" };

export default async function MentorPage() {
  const me = (await getCurrentUser("mentor"))!; // الـ middleware يضمن وجود الجلسة في الوضع الحقيقي
  const MENTOR_ID = me.id;
  const [students, subs, weeks, groups] = await Promise.all([
    listStudentsForMentor(MENTOR_ID),
    listSubmissionsForMentor(MENTOR_ID),
    listWeeks(),
    listGroups(),
  ]);
  const insight = await getInsightInput(me);
  const risks = studentsAtRisk(insight);
  const cards = students.flatMap((st) => {
    const c = parentCard(insight, st.id);
    return c ? [{ id: st.id, name: st.full_name, message: parentMessage(c), phone: c.guardian?.phone ?? null, week: c.week?.number ?? null }] : [];
  });
  const group = groups.find((g) => g.mentor_id === MENTOR_ID);
  const published = weeks.filter((w) => w.published);
  const pending = subs.filter((s) => s.status === "submitted").length;

  return (
    <PlatformShell role="mentor" active="home" user={{ name: me.full_name, avatar: me.avatar_url }} counts={{ review: pending }}>
      <PageHead title={group ? `مجموعتك: ${group.name}` : "لم تُربط بمجموعة بعد"} text={`${students.length} طلاب · ${pending} تسليمات بانتظار مراجعتك`} />

      <div className="ss-cta">
        <div>
          <b>عندك جلسة اليوم؟</b>
          <p>افتح وضع الجلسة: حضور بلمسة، مؤقت، صور وملاحظات — والتقرير ينكتب لحاله.</p>
        </div>
        <Link href="/mentor/session" className="pf-btn flame">ابدأ وضع الجلسة</Link>
      </div>

      <AtRisk risks={risks} from={me.full_name} />

      <section className="pf-card" style={{ marginTop: 22 }}>
        <h2>تقدّم الطلاب أسبوعًا بأسبوع</h2>
        <div className="pf-table-wrap">
          <table className="pf-table">
            <thead>
              <tr>
                <th>الطالب</th>
                {published.map((w) => (
                  <th key={w.id} style={{ textAlign: "center" }}>
                    أ{w.number}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.id}>
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={st.full_name} src={st.avatar_url} size={30} />
                      <b>{st.full_name}</b>
                    </span>
                  </td>
                  {published.map((w) => {
                    const s = subs.find((x) => x.student_id === st.id && x.week_id === w.id);
                    const st8 = s?.status ?? "none";
                    return (
                      <td key={w.id} style={{ textAlign: "center" }}>
                        <span className={`pf-dot d-${st8}`} title={st8} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pf-legend">
          <span><i className="pf-dot d-reviewed" /> تمت المراجعة</span>
          <span><i className="pf-dot d-submitted" /> بانتظارك</span>
          <span><i className="pf-dot d-needs_changes" /> يحتاج تعديل</span>
          <span><i className="pf-dot d-none" /> لم يسلّم</span>
        </div>
      </section>

      <WeekCards rows={cards} />

      <ReviewBoard initial={subs} />
    </PlatformShell>
  );
}
