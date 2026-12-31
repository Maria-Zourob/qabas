"use client";

// الطلاب والمجموعات: إدارة المجموعات (اسم + مدرب)، نقل طالب، كلمة سر جديدة، وتصدير Excel.
import type { Group } from "@qabas/shared";
import Link from "next/link";
import { useState } from "react";
import { resetStudentPasswordAction, saveGroupAction, setStudentGroupAction } from "@/app/(platform)/actions";
import { Avatar, waLink } from "@/components/platform/shell";
import { PublicToggle } from "./public-toggle";

type S = { id: string; full_name: string; username: string | null; grade: number | null; area: string | null; group_id: string | null; avatar_url: string | null; public_portfolio: boolean };
type M = { id: string; full_name: string };
type Guardian = { name: string; phone: string };

const NONE = "__none";
const esc = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function StudentsAdmin({
  students: initialStudents,
  groups: initialGroups,
  mentors,
  reviewed,
  published,
  guardians,
}: {
  students: S[];
  groups: Group[];
  mentors: M[];
  reviewed: Record<string, number>;
  published: number;
  guardians: Record<string, Guardian>;
}) {
  const [students, setStudents] = useState(initialStudents);
  const [groups, setGroups] = useState(initialGroups);
  const [editing, setEditing] = useState<Partial<Group> | null>(null);
  const [reset, setReset] = useState<{ s: S; password: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const mentorName = (id: string | null) => mentors.find((m) => m.id === id)?.full_name;
  const groupName = (id: string | null) => groups.find((g) => g.id === id)?.name ?? "بدون مجموعة";
  const ungrouped = students.filter((s) => !groups.some((g) => g.id === s.group_id));
  const sections = [...groups, ...(ungrouped.length ? [{ id: NONE, name: "بدون مجموعة", mentor_id: null, created_at: "" } as Group] : [])];
  const match = (s: S) => !q || s.full_name.includes(q) || (s.username ?? "").includes(q.toLowerCase());

  async function move(s: S, groupId: string) {
    const next = groupId === NONE ? null : groupId;
    setBusy(s.id);
    const r = await setStudentGroupAction(s.id, next);
    setBusy(null);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setStudents((xs) => xs.map((x) => (x.id === s.id ? { ...x, group_id: next } : x)));
    setMsg({ ok: true, text: `✓ ${s.full_name} صار في ${groupName(next)}` });
  }

  async function resetPassword(s: S) {
    if (!window.confirm(`كلمة سر جديدة لـ ${s.full_name}؟ القديمة رح تبطل تشتغل.`)) return;
    setBusy(s.id);
    const r = await resetStudentPasswordAction(s.id);
    setBusy(null);
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    setReset({ s, password: r.password });
  }

  function exportCsv() {
    const head = ["الطالب", "اسم المستخدم", "الصف", "المنطقة", "المجموعة", "المدرب", "شعلات", "من أصل", "ملف منشور", "ولي الأمر", "جوال ولي الأمر"];
    const rows = students.map((s) => {
      const g = guardians[s.id];
      return [s.full_name, s.username, s.grade, s.area, groupName(s.group_id), mentorName(groups.find((x) => x.id === s.group_id)?.mentor_id ?? null) ?? "", reviewed[s.id] ?? 0, published, s.public_portfolio ? "نعم" : "لا", g?.name ?? "", g?.phone ?? ""];
    });
    const csv = "\uFEFF" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `qabas-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  return (
    <>
      <div className="sa-bar">
        <input className="pf-input" style={{ maxWidth: 260 }} placeholder="بحث بالاسم أو اسم المستخدم" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
        <div className="sa-acts">
          <button className="pf-btn" type="button" onClick={exportCsv} disabled={!students.length}>
            تصدير Excel
          </button>
          <button className="pf-btn primary" type="button" onClick={() => setEditing({ name: "", mentor_id: null })}>
            + مجموعة جديدة
          </button>
        </div>
      </div>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`sa-msg${msg.ok ? "" : " err"}`}>
          {msg.text}
        </p>
      )}

      {sections.map((g) => {
        const members = (g.id === NONE ? ungrouped : students.filter((s) => s.group_id === g.id)).filter(match);
        return (
          <section key={g.id} className="pf-card">
            <h2 className="sa-head">
              <span>{g.name}</span>
              <span className="pf-muted" style={{ fontFamily: "Tajawal", fontWeight: 500 }}>
                المدرب: {mentorName(g.mentor_id) ?? "—"}
              </span>
              {g.id !== NONE && (
                <button className="pf-btn sm ghost" type="button" onClick={() => setEditing(g)} aria-label={`تعديل ${g.name}`}>
                  تعديل
                </button>
              )}
            </h2>
            {!members.length ? (
              <div className="pf-empty">{q ? "لا نتائج." : "لا طلاب في هذه المجموعة بعد."}</div>
            ) : (
              <div className="pf-table-wrap">
                <table className="pf-table">
                  <thead>
                    <tr>
                      <th>الطالب</th>
                      <th>اسم المستخدم</th>
                      <th>الصف</th>
                      <th>التقدّم</th>
                      <th>المجموعة</th>
                      <th>نشر للعامة</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((s) => {
                      const done = reviewed[s.id] ?? 0;
                      return (
                        <tr key={s.id}>
                          <td>
                            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <Avatar name={s.full_name} src={s.avatar_url} size={32} />
                              <Link href={`/portfolio/${s.username}`} style={{ fontWeight: 700, color: "inherit" }}>
                                {s.full_name}
                              </Link>
                            </span>
                          </td>
                          <td dir="ltr" style={{ textAlign: "right" }} className="pf-muted">
                            {s.username}
                          </td>
                          <td>{s.grade}</td>
                          <td style={{ minWidth: 140 }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{ flex: 1, height: 6, borderRadius: 6, background: "#F1EADF", overflow: "hidden" }}>
                                <span style={{ display: "block", height: "100%", width: `${published ? (done / published) * 100 : 0}%`, background: "#F9B562" }} />
                              </span>
                              <span className="pf-muted">
                                {done}/{published}
                              </span>
                            </span>
                          </td>
                          <td>
                            <select
                              className="pf-select sa-move"
                              value={s.group_id && groups.some((x) => x.id === s.group_id) ? s.group_id : NONE}
                              onChange={(e) => move(s, e.target.value)}
                              disabled={busy === s.id}
                              aria-label={`مجموعة ${s.full_name}`}
                            >
                              {groups.map((x) => (
                                <option key={x.id} value={x.id}>
                                  {x.name}
                                </option>
                              ))}
                              <option value={NONE}>بدون مجموعة</option>
                            </select>
                          </td>
                          <td>
                            <PublicToggle studentId={s.id} name={s.full_name} initial={s.public_portfolio} />
                          </td>
                          <td>
                            <button className="pf-btn sm sa-key" type="button" onClick={() => resetPassword(s)} disabled={busy === s.id} title="كلمة سر جديدة" aria-label={`كلمة سر جديدة لـ ${s.full_name}`}>
                              🔑
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {editing && (
        <GroupModal
          group={editing}
          mentors={mentors}
          onClose={() => setEditing(null)}
          onSaved={(g) => {
            setGroups((xs) => (xs.some((x) => x.id === g.id) ? xs.map((x) => (x.id === g.id ? g : x)) : [...xs, g]));
            setEditing(null);
            setMsg({ ok: true, text: `✓ حُفظت ${g.name}` });
          }}
        />
      )}
      {reset && <PasswordModal s={reset.s} password={reset.password} guardian={guardians[reset.s.id]} onClose={() => setReset(null)} />}
    </>
  );
}

function GroupModal({ group, mentors, onClose, onSaved }: { group: Partial<Group>; mentors: M[]; onClose: () => void; onSaved: (g: Group) => void }) {
  const [name, setName] = useState(group.name ?? "");
  const [mentor, setMentor] = useState(group.mentor_id ?? "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    setErr("");
    const r = await saveGroupAction({ id: group.id, name, mentorId: mentor || null });
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    onSaved(r.group);
  }
  return (
    <div className="pf-modal-bg" onClick={onClose}>
      <div className="pf-modal" role="dialog" aria-modal="true" aria-label={group.id ? "تعديل المجموعة" : "مجموعة جديدة"} onClick={(e) => e.stopPropagation()}>
        <h3>{group.id ? "تعديل المجموعة" : "مجموعة جديدة"}</h3>
        <label className="sa-field">
          اسم المجموعة
          <input className="pf-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: مجموعة خان يونس — الأحد" autoFocus />
        </label>
        <label className="sa-field">
          المدرب
          <select className="pf-select" value={mentor} onChange={(e) => setMentor(e.target.value)}>
            <option value="">— بدون مدرب بعد —</option>
            {mentors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name}
              </option>
            ))}
          </select>
        </label>
        {!mentors.length && <p className="pf-muted" style={{ margin: 0, fontSize: 13 }}>ما في حسابات مدربين بعد. حساب المدرب يُعمل من Supabase (SETUP.md الخطوة 7).</p>}
        {err && (
          <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>
            {err}
          </p>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="pf-btn ghost" type="button" onClick={onClose}>
            إلغاء
          </button>
          <button className="pf-btn primary" type="button" onClick={save} disabled={busy}>
            {busy ? "…" : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PasswordModal({ s, password, guardian, onClose }: { s: S; password: string; guardian?: Guardian; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://qabas-seven.vercel.app").replace(/\/$/, "");
  const text = `مرحبًا${guardian ? ` ${guardian.name}` : ""}، هذه كلمة سر جديدة لحساب ${s.full_name} على منصة قبس:\nرابط الدخول: ${site}/login\nاسم المستخدم: ${s.username}\nكلمة السر: ${password}\nبعد الدخول رح يُطلب منه اختيار كلمة سر جديدة.`;
  return (
    <div className="pf-modal-bg">
      <div className="pf-modal" role="dialog" aria-modal="true" aria-label="كلمة سر جديدة">
        <h3>كلمة سر جديدة لـ {s.full_name}</h3>
        <p className="pf-muted" style={{ margin: 0 }}>تظهر مرة واحدة فقط. ابعتيها لولي الأمر الآن.</p>
        <div className="sa-cred">
          <span>
            اسم المستخدم: <b dir="ltr">{s.username}</b>
          </span>
          <span>
            كلمة السر: <b dir="ltr">{password}</b>
          </span>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <button
            className="pf-btn"
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
              } catch {}
            }}
          >
            {copied ? "✓ نُسخت" : "نسخ الرسالة"}
          </button>
          {guardian?.phone && (
            <a className="pf-btn primary" href={waLink(guardian.phone, text)} target="_blank" rel="noreferrer">
              إرسال لولي الأمر على واتساب
            </a>
          )}
          <button className="pf-btn ghost" type="button" onClick={onClose}>
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
