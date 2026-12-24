// «الإنذار المبكر»: الطلاب المعرّضون للانقطاع، مع سبب واضح وزر تواصل مع ولي الأمر.
// يظهر للمدرب (طلاب مجموعته) وللإدارة (الجميع). أرقام الأهل لا تظهر نصًا — فقط زر واتساب.
import Link from "next/link";
import { waHref } from "@/lib/forms/email";
import { firstName, type Risk } from "@/lib/platform/insights";

export function guardianMessage(r: Risk, from: string) {
  const first = firstName(r.student.full_name);
  const g = r.guardian?.name ? ` ${r.guardian.name}` : "";
  return `مرحبًا${g}، معكم ${from} من فريق قبس 🌟\nحبّينا نطمئن على ${first}، لاحظنا ${r.reasons.map((x) => x.text).join(" و")}.\nإذا في أي ظرف أو شي بنقدر نساعد فيه حتى يكمل البرنامج معنا، احكولنا.`;
}

export function AtRisk({ risks, from, showGroup = false, limit }: { risks: Risk[]; from: string; showGroup?: boolean; limit?: number }) {
  const list = limit ? risks.slice(0, limit) : risks;
  return (
    <section className="pf-card ar-card" aria-labelledby="ar-h" id="risk">
      <div className="ar-head">
        <h2 id="ar-h">
          <span className="ar-pulse" aria-hidden="true" />
          يحتاجون متابعة
        </h2>
        <span className="ar-n">{risks.length ? `${risks.length} طلاب` : "لا أحد"}</span>
      </div>
      {!risks.length ? (
        <p className="ar-ok">✓ كل الطلاب ماشيين تمام هذا الأسبوع.</p>
      ) : (
        <ul className="ar-list">
          {list.map((r) => (
            <li key={r.student.id} className={`ar-item lv-${r.level}`}>
              <div className="ar-who">
                <b>{r.student.full_name}</b>
                {showGroup && r.group && <small>{r.group}</small>}
                <span className="ar-tags">
                  {r.reasons.map((x) => (
                    <span key={x.code} className={`ar-tag t-${x.code}`}>{x.text}</span>
                  ))}
                </span>
              </div>
              {r.guardian ? (
                <a className="pf-btn ar-wa" href={waHref(r.guardian.phone, guardianMessage(r, from))} target="_blank" rel="noreferrer">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.5-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z" /></svg>
                  تواصل مع الأهل
                </a>
              ) : (
                <span className="ar-nophone">لا يوجد رقم لولي الأمر</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {limit && risks.length > limit && (
        <Link href="/admin/digest#risk" className="ar-more">عرض الكل ({risks.length}) ←</Link>
      )}
    </section>
  );
}
