"use client";
// صفحة الطالب: صورته، تقدّمه بالشعلات، مهمة الأسبوع والتسليم، وملاحظات المدرب.
// الصور تُضغط هنا (WebP صغير) قبل الرفع — مهم لنت غزة.
import type { Week } from "@qabas/shared";
import Link from "next/link";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { saveSubmissionAction, uploadAvatarAction } from "@/app/(platform)/actions";
import { Avatar, Badge, fmtDate } from "@/components/platform/shell";
import type { Person, SubmissionWithWeek } from "@/lib/platform/data";

async function compressImage(file: File, max: number): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("compress"))), "image/webp", 0.82));
}

export function StudentHome({
  me,
  weeks,
  subs: initial,
  mustChange,
  certificateCode,
  likes = 0,
}: {
  me: Person;
  weeks: Week[];
  subs: SubmissionWithWeek[];
  mustChange: boolean;
  certificateCode: string | null;
  likes?: number;
}) {
  const [subs, setSubs] = useState(initial);
  const [avatar, setAvatar] = useState<string | null>(me.avatar_url ?? null);
  const [avatarErr, setAvatarErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const done = new Set(subs.filter((s) => s.status === "reviewed").map((s) => s.week_id));
  const current = weeks.find((w) => !subs.some((s) => s.week_id === w.id && s.status !== "needs_changes")) ?? weeks[weeks.length - 1];
  const currentSub = subs.find((s) => s.week_id === current?.id);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [desc, setDesc] = useState("");
  const [cover, setCover] = useState<Blob | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  async function pickAvatar(f: File) {
    setAvatarErr("");
    const blob = await compressImage(f, 400);
    const prev = avatar;
    setAvatar(URL.createObjectURL(blob));
    const fd = new FormData();
    fd.set("avatar", blob, "avatar.webp");
    const r = await uploadAvatarAction(fd);
    if (!r.ok) {
      setAvatar(prev);
      setAvatarErr(r.error);
    }
  }

  async function pickCover(f: File) {
    const blob = await compressImage(f, 1200);
    setCover(blob);
    setCoverPreview(URL.createObjectURL(blob));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return setErr("اكتب اسمًا للعبتك.");
    if (url && !/^https?:\/\//.test(url)) return setErr("الرابط يجب أن يبدأ بـ https://");
    setErr("");
    const fd = new FormData();
    fd.set("weekId", current.id);
    fd.set("title", title.trim());
    fd.set("gameUrl", url.trim());
    fd.set("description", desc.trim());
    if (cover) fd.set("cover", cover, "cover.webp");
    start(async () => {
      const r = await saveSubmissionAction(fd);
      if (!r.ok) return setErr(r.error);
      const now = new Date().toISOString();
      setSubs((ss) => [
        ...ss.filter((s) => s.week_id !== current.id),
        {
          id: "new-" + now,
          student_id: me.id,
          week_id: current.id,
          title,
          game_url: url || null,
          description: desc || null,
          cover_path: null,
          cover_url: coverPreview,
          status: "submitted",
          mentor_feedback: null,
          reviewed_by: null,
          reviewed_at: null,
          created_at: now,
          updated_at: now,
          week: current,
        },
      ]);
      setSent(true);
    });
  }

  return (
    <>
      {mustChange && (
        <div className="pf-note" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
          <span>كلمة السر الحالية مؤقتة. غيّرها لكلمة تحفظها أنت فقط.</span>
          <Link href="/account" className="pf-btn sm primary">
            غيّر كلمة السر
          </Link>
        </div>
      )}
      <section className="pf-card st-hero">
        <button type="button" className="st-avatar" onClick={() => fileRef.current?.click()} aria-label="تغيير الصورة">
          <Avatar name={me.full_name} src={avatar} size={88} />
          <span>تغيير</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) await pickAvatar(f);
          }}
        />
        <div style={{ flex: 1, minWidth: 200 }}>
          <h1 style={{ margin: 0, fontFamily: "El Messiri", fontSize: 26, fontWeight: 600 }}>أهلًا {me.full_name.split(" ")[0]} 👋</h1>
          <p className="pf-muted" style={{ margin: "6px 0 14px", fontSize: 15 }}>
            أشعلت {done.size} من {weeks.length} شعلات. استمر!
          </p>
          <div className="st-flames" aria-label={`التقدّم: ${done.size} من ${weeks.length}`}>
            {weeks.map((w) => (
              <span key={w.id} className={done.has(w.id) ? "lit" : ""} title={`الأسبوع ${w.number}`}>
                <img src="/brand/flame.svg" alt="" />
              </span>
            ))}
          </div>
        </div>
        {avatarErr && (
          <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14, flexBasis: "100%" }}>
            {avatarErr}
          </p>
        )}
        <Link href={`/portfolio/${me.username}`} className="pf-btn flame">
          ملف إنجازي ←
        </Link>
      </section>

      {certificateCode && (
        <section className="pf-card st-cert">
          <img src="/brand/flame.svg" alt="" aria-hidden="true" />
          <div style={{ flex: 1, minWidth: 180 }}>
            <b>مبروك! شهادة إتمامك جاهزة 🎓</b>
            <p className="pf-muted" style={{ margin: "4px 0 0" }}>
              حمّلها PDF، أو شارك رابطها؛ فيها رمز يتحقق منه أي أحد.
            </p>
          </div>
          <a className="pf-btn flame" href={`/certificate/${certificateCode}`} target="_blank" rel="noreferrer">
            افتح الشهادة
          </a>
        </section>
      )}
      <ShareCard me={me} likes={likes} />

      {current && (
        <section className="pf-card">
          <h2>
            مهمة الأسبوع {current.number}: {current.title}
          </h2>
          <p style={{ margin: "0 0 6px", lineHeight: 1.9 }}>{current.summary}</p>
          {current.task && <p style={{ margin: "0 0 18px", lineHeight: 1.9, fontWeight: 700 }}>المطلوب: {current.task}</p>}
          {current.video_url && (
            <a href={current.video_url} target="_blank" rel="noreferrer" className="pf-btn sm" style={{ marginBottom: 18, alignSelf: "flex-start", display: "inline-flex" }}>
              ▶ شاهد فيديو الشرح
            </a>
          )}
          {currentSub?.status === "needs_changes" && !sent && (
            <div className="pf-note">
              <b>ملاحظة المدرب:</b> {currentSub.mentor_feedback}
            </div>
          )}
          {sent || currentSub?.status === "submitted" ? (
            <div className="pf-note ok">وصل تسليمك! سيراجعه مدربك ويكتب لك ملاحظاته قريبًا.</div>
          ) : (
            <form onSubmit={submit} noValidate style={{ display: "grid", gap: 14 }}>
              <div className="pf-two" style={{ gap: 14 }}>
                <label className="st-field">
                  اسم اللعبة
                  <input className="pf-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="النجمة الهاربة" />
                </label>
                <label className="st-field">
                  رابط اللعبة (اختياري)
                  <input className="pf-input" dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://scratch.mit.edu/..." />
                </label>
              </div>
              <label className="st-field">
                احكِ لنا عنها
                <textarea className="pf-textarea" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="ماذا تفعل لعبتك؟ ما الذي تعلّمته؟" />
              </label>
              <label className="st-field">
                صورة من اللعبة (اختياري — تظهر في ملف إنجازك)
                <span className="st-cover">
                  {coverPreview ? <img src={coverPreview} alt="" /> : <span>اختر صورة شاشة من لعبتك</span>}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) await pickCover(f);
                    }}
                  />
                </span>
              </label>
              {err && <p role="alert" style={{ margin: 0, color: "#B42318", fontSize: 14 }}>{err}</p>}
              <button className="pf-btn primary" type="submit" disabled={pending} style={{ justifySelf: "start" }}>
                {pending ? "جارٍ التسليم…" : "سلّم المهمة"}
              </button>
            </form>
          )}
        </section>
      )}

      <section className="pf-card">
        <h2>تسليماتي السابقة</h2>
        <ul className="pf-list">
          {[...subs]
            .sort((a, b) => b.week.number - a.week.number)
            .map((s) => (
              <li key={s.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <b style={{ flex: 1 }}>
                    الأسبوع {s.week.number} · {s.title}
                  </b>
                  <span className="pf-muted">{fmtDate(s.created_at)}</span>
                  <Badge status={s.status} />
                </div>
                {s.mentor_feedback && <div className="pf-note">{s.mentor_feedback}</div>}
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}

function ShareCard({ me, likes }: { me: Person; likes: number }) {
  const [copied, setCopied] = useState(false);
  if (!me.username) return null;
  if (!me.public_portfolio)
    return (
      <div className="pf-note" style={{ margin: 0 }}>
        ملف إنجازك خاص الآن، يراه أنت ومدربك فقط. بعد موافقة ولي أمرك تقدر الإدارة تنشره، وتشاركه مع أهلك وأصحابك.
      </div>
    );
  // نفس الرابط على السيرفر والمتصفح (بدون window) حتى لا يختلف الـ HTML
  const url = `${(process.env.NEXT_PUBLIC_SITE_URL || "https://qabas-seven.vercel.app").replace(/\/$/, "")}/portfolio/${me.username}`;
  const msg = `هذا ملف إنجازي في قبس، فيه الألعاب اللي بنيتها 🎮\n${url}`;
  return (
    <section className="pf-card st-share">
      <div>
        <b>ملف إنجازك منشور ✨</b>
        <p className="pf-muted" style={{ margin: "4px 0 0" }}>
          شاركه مع أهلك وأصحابك. ألعابك كمان بتظهر في <a href="/games" style={{ color: "#4b2e83", fontWeight: 700 }}>معرض الألعاب</a>.
        </p>
        {likes > 0 && (
          <p className="st-likes">
            ❤️ <b>{likes}</b> {likes === 1 ? "إعجاب" : likes === 2 ? "إعجابين" : likes <= 10 ? "إعجابات" : "إعجاب"} على ألعابك من زوار المعرض
          </p>
        )}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          className="pf-btn sm"
          onClick={() => {
            navigator.clipboard?.writeText(url);
            setCopied(true);
          }}
        >
          {copied ? "نُسخ ✓" : "نسخ الرابط"}
        </button>
        <a className="pf-btn sm flame" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">
          واتساب
        </a>
      </div>
    </section>
  );
}
