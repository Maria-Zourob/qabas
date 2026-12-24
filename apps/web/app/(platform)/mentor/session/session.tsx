"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { firstName } from "@/lib/platform/insights";
import { moveTaskAction, saveTaskAction, uploadTaskPhotoAction } from "@/app/(platform)/actions";

type G = { id: string; name: string; suggestedWeek: string };
type W = { id: string; number: number; title: string };
type S = { id: string; name: string; group: string; avatar: string | null };

type Draft = {
  groupId: string;
  weekId: string;
  date: string;
  startedAt: number | null; // بداية الجلسة (لحساب المدة)
  present: string[];
  covered: string;
  challenges: string;
  nextSteps: string;
  photos: string[]; // dataURL مضغوطة — تبقى على الجهاز لو انقطع النت
};

const KEY = "qabas.session.draft";
const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD بتوقيت الجهاز
const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

async function compress(file: File, max = 1200): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.75);
}
const toBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob();

function load(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}
function save(d: Draft | null) {
  try {
    if (d) localStorage.setItem(KEY, JSON.stringify(d));
    else localStorage.removeItem(KEY);
  } catch {
    /* الذاكرة ممتلئة أو المتصفح يمنع — نكمل بدون مسودة */
  }
}

export function SessionMode({ mentorName, groups, weeks, students }: { mentorName: string; groups: G[]; weeks: W[]; students: S[] }) {
  const first = groups[0];
  const fresh = (gid = first?.id ?? ""): Draft => ({
    groupId: gid,
    weekId: groups.find((g) => g.id === gid)?.suggestedWeek ?? "",
    date: today(),
    startedAt: null,
    present: [],
    covered: "",
    challenges: "",
    nextSteps: "",
    photos: [],
  });
  const [d, setD] = useState<Draft>(fresh);
  const [restored, setRestored] = useState(false);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [timer, setTimer] = useState<{ total: number; endsAt: number | null; left: number } | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "offline" | "error" | "done">("idle");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState<{ present: number; total: number; minutes: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // استرجاع المسودة مرة واحدة
  useEffect(() => {
    const old = load();
    if (old && groups.some((g) => g.id === old.groupId)) {
      setD(old);
      setRestored(true);
    }
    setReady(true);
  }, [groups]);
  useEffect(() => {
    if (ready && state !== "done") save(d.startedAt ? d : null);
  }, [d, ready, state]);

  // ساعة واحدة تحرّك المؤقتين
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (timer?.endsAt && now >= timer.endsAt) {
      setTimer({ ...timer, endsAt: null, left: 0 });
      try {
        navigator.vibrate?.([300, 120, 300]);
      } catch {}
    }
  }, [now, timer]);

  const roster = useMemo(() => students.filter((s) => s.group === d.groupId), [students, d.groupId]);
  const week = weeks.find((w) => w.id === d.weekId);
  const group = groups.find((g) => g.id === d.groupId);
  const upd = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const toggle = (id: string) => upd({ present: d.present.includes(id) ? d.present.filter((x) => x !== id) : [...d.present, id] });

  const timerLeft = timer ? (timer.endsAt ? timer.endsAt - now : timer.left) : 0;
  const startTimer = (min: number) => setTimer({ total: min * 60_000, endsAt: Date.now() + min * 60_000, left: min * 60_000 });
  const pauseTimer = () => timer && setTimer(timer.endsAt ? { ...timer, endsAt: null, left: timer.endsAt - Date.now() } : { ...timer, endsAt: Date.now() + timer.left });

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = 4 - d.photos.length;
    const list = await Promise.all([...files].slice(0, room).map((f) => compress(f)));
    setD((x) => ({ ...x, photos: [...x.photos, ...list].slice(0, 4) }));
  }

  async function finish() {
    if (!d.covered.trim()) {
      setMsg("اكتب سطرًا واحدًا على الأقل: ماذا أنجزتم؟");
      setState("error");
      document.getElementById("ss-covered")?.focus();
      return;
    }
    setState("sending");
    setMsg("");
    const minutes = d.startedAt ? Math.round((Date.now() - d.startedAt) / 60000) : 0;
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
      const r = await saveTaskAction({
        kind: "session_report",
        priority: "normal",
        title: `تقرير جلسة الأسبوع ${week?.number ?? ""} — ${week?.title ?? ""}`.trim(),
        description: minutes ? `سُجّل من وضع الجلسة · المدة ${minutes} دقيقة` : "سُجّل من وضع الجلسة",
        groupId: d.groupId,
        weekId: d.weekId,
        sessionDate: d.date,
        presentIds: d.present,
        covered: d.covered,
        challenges: d.challenges,
        nextSteps: d.nextSteps,
      });
      if (!r.ok) {
        setMsg(r.error);
        setState("error");
        return;
      }
      for (const p of d.photos) {
        const fd = new FormData();
        fd.set("taskId", r.task.id);
        fd.set("photo", await toBlob(p), "photo.webp");
        await uploadTaskPhotoAction(fd);
      }
      // التقرير يروح مباشرة لعمود «للمراجعة» حتى تشوفه الإدارة
      await moveTaskAction(r.task.id, "in_review", Date.now() / 1000);
      setSent({ present: d.present.length, total: roster.length, minutes });
      save(null);
      setState("done");
    } catch {
      // ما في نت أو انقطع الاتصال: المسودة محفوظة على الجهاز
      setState("offline");
    }
  }

  if (!first) {
    return (
      <main className="ss" dir="rtl">
        <div className="ss-empty">
          <h1>لم تُربط بمجموعة بعد</h1>
          <p>اطلب من الإدارة ربطك بمجموعة حتى تقدر تفتح وضع الجلسة.</p>
          <Link href="/mentor" className="pf-btn">رجوع</Link>
        </div>
      </main>
    );
  }

  if (state === "done" && sent) {
    return (
      <main className="ss" dir="rtl">
        <div className="ss-done" role="status">
          <div className="ss-done-flame" aria-hidden="true">🔥</div>
          <h1>أُرسل تقرير الجلسة</h1>
          <p>
            حضور {sent.present} من {sent.total}
            {sent.minutes ? ` · ${sent.minutes} دقيقة` : ""} · الآن في عمود «للمراجعة» على لوحة العمل.
          </p>
          <div className="ss-done-actions">
            <Link href="/mentor#cards" className="pf-btn flame">أرسل بطاقات الأسبوع للأهالي</Link>
            <Link href="/board?as=mentor" className="pf-btn">افتح لوحة العمل</Link>
            <button className="pf-btn ghost" onClick={() => { setD(fresh(d.groupId)); setSent(null); setState("idle"); }}>جلسة جديدة</button>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- قبل البدء ---------- */
  if (!d.startedAt) {
    return (
      <main className="ss" dir="rtl">
        <header className="ss-top">
          <Link href="/mentor" className="ss-back" aria-label="رجوع">→</Link>
          <span>وضع الجلسة</span>
        </header>
        <section className="ss-setup">
          <p className="ss-hi">أهلًا {firstName(mentorName)} 👋</p>
          <h1>جاهز للجلسة؟</h1>
          {groups.length > 1 && (
            <label className="ss-field">
              المجموعة
              <select value={d.groupId} onChange={(e) => setD(fresh(e.target.value))}>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </label>
          )}
          {groups.length === 1 && <p className="ss-group">{first.name}</p>}
          <label className="ss-field">
            الأسبوع
            <select value={d.weekId} onChange={(e) => upd({ weekId: e.target.value })}>
              {weeks.map((w) => <option key={w.id} value={w.id}>الأسبوع {w.number} — {w.title}</option>)}
            </select>
          </label>
          <label className="ss-field">
            التاريخ
            <input type="date" value={d.date} onChange={(e) => upd({ date: e.target.value })} />
          </label>
          <button className="ss-go" onClick={() => upd({ startedAt: Date.now() })}>ابدأ الجلسة</button>
          <p className="ss-note">كل شيء يُحفظ على جهازك أولًا بأول — لو انقطع النت ما بيضيع شيء.</p>
        </section>
      </main>
    );
  }

  /* ---------- أثناء الجلسة ---------- */
  const pct = timer ? Math.max(0, Math.min(1, timerLeft / timer.total)) : 0;
  return (
    <main className="ss live" dir="rtl">
      <header className="ss-top">
        <Link href="/mentor" className="ss-back" aria-label="رجوع (الجلسة محفوظة)">→</Link>
        <span>
          <b>الأسبوع {week?.number}</b> · {group?.name}
        </span>
        <span className="ss-clock" aria-label="مدة الجلسة">{mmss(now - d.startedAt)}</span>
      </header>

      {restored && (
        <p className="ss-restored" role="status">
          رجّعنا جلستك المحفوظة 👌
          <button onClick={() => setRestored(false)} aria-label="إخفاء">×</button>
        </p>
      )}

      <section className="ss-block" aria-labelledby="ss-att">
        <div className="ss-head">
          <h2 id="ss-att">الحضور</h2>
          <span className="ss-count">
            <b>{d.present.length}</b> من {roster.length}
          </span>
          <button className="ss-mini" onClick={() => upd({ present: d.present.length === roster.length ? [] : roster.map((s) => s.id) })}>
            {d.present.length === roster.length ? "إلغاء الكل" : "الكل حاضر"}
          </button>
        </div>
        <div className="ss-roster">
          {roster.map((s) => {
            const on = d.present.includes(s.id);
            return (
              <button key={s.id} className={`ss-kid${on ? " on" : ""}`} aria-pressed={on} onClick={() => toggle(s.id)}>
                <span className="ss-face">{s.avatar ? <img src={s.avatar} alt="" /> : s.name.charAt(0)}</span>
                <span className="ss-name">{s.name}</span>
                <span className="ss-tick" aria-hidden="true">{on ? "✓" : ""}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ss-block" aria-labelledby="ss-tm">
        <div className="ss-head">
          <h2 id="ss-tm">مؤقّت النشاط</h2>
        </div>
        <div className="ss-timer">
          <div className={`ss-ring${timer && timerLeft <= 0 ? " ring-done" : ""}`} style={{ ["--p" as string]: pct }}>
            <span>{timer ? (timerLeft <= 0 ? "انتهى!" : mmss(timerLeft)) : "--:--"}</span>
          </div>
          <div className="ss-presets">
            {[5, 10, 15, 20].map((m) => (
              <button key={m} className="ss-chip" onClick={() => startTimer(m)}>{m} د</button>
            ))}
            {timer && timerLeft > 0 && <button className="ss-chip alt" onClick={pauseTimer}>{timer.endsAt ? "إيقاف مؤقت" : "استئناف"}</button>}
            {timer && <button className="ss-chip alt" onClick={() => setTimer(null)}>إلغاء</button>}
          </div>
        </div>
      </section>

      <section className="ss-block" aria-labelledby="ss-ph">
        <div className="ss-head">
          <h2 id="ss-ph">صور الجلسة</h2>
          <span className="ss-count">{d.photos.length} / 4</span>
        </div>
        <div className="ss-photos">
          {d.photos.map((p, i) => (
            <figure key={i}>
              <img src={p} alt={`صورة ${i + 1}`} />
              <button aria-label="حذف الصورة" onClick={() => upd({ photos: d.photos.filter((_, j) => j !== i) })}>×</button>
            </figure>
          ))}
          {d.photos.length < 4 && (
            <button className="ss-snap" onClick={() => fileRef.current?.click()}>
              <span aria-hidden="true">📷</span>صورة
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
        </div>
        <p className="ss-hint">صور للأيدي والشاشات والجو العام أفضل من صور الوجوه.</p>
      </section>

      <section className="ss-block" aria-labelledby="ss-nt">
        <div className="ss-head">
          <h2 id="ss-nt">ملاحظات</h2>
        </div>
        <label className="ss-field">
          ماذا أنجزنا؟ *
          <textarea id="ss-covered" rows={3} value={d.covered} onChange={(e) => upd({ covered: e.target.value })} placeholder="مثال: بنينا لعبة النجمة الهاربة واستخدمنا الشرط" />
        </label>
        <label className="ss-field">
          تحديات
          <textarea rows={2} value={d.challenges} onChange={(e) => upd({ challenges: e.target.value })} placeholder="انقطاع كهرباء، جهاز واحد لطالبين..." />
        </label>
        <label className="ss-field">
          الخطوة الجاية
          <textarea rows={2} value={d.nextSteps} onChange={(e) => upd({ nextSteps: e.target.value })} />
        </label>
      </section>

      <footer className="ss-bar">
        {state === "offline" && <p className="ss-warn" role="alert">ما في اتصال — التقرير محفوظ على جهازك. جرّب «إنهاء وإرسال» لما يرجع النت.</p>}
        {state === "error" && msg && <p className="ss-warn" role="alert">{msg}</p>}
        <button className="ss-go" onClick={finish} disabled={state === "sending"}>
          {state === "sending" ? "جاري الإرسال…" : "إنهاء الجلسة وإرسال التقرير"}
        </button>
        <button
          className="ss-mini danger"
          onClick={() => {
            if (confirm("حذف هذه الجلسة بدون إرسال؟")) {
              save(null);
              setD(fresh(d.groupId));
              setRestored(false);
            }
          }}
        >
          إلغاء الجلسة
        </button>
      </footer>
    </main>
  );
}
