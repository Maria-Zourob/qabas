"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { likeGameAction } from "@/app/(platform)/actions";
import type { GalleryGame } from "@/lib/platform/data";

const KEY = "qabas.liked";
const COLORS = ["#4B2E83", "#1E7F75", "#C9741D", "#6A3FB5", "#B8475C", "#2F6FB0"];
const ICONS = ["🎮", "🚀", "⭐", "🧩", "🎨", "🐱", "🌧️", "🐟", "🏁", "🌙"];

export function Gallery({ games }: { games: GalleryGame[] }) {
  const weeks = [...new Map(games.map((g) => [g.week_number, g.week_title])).entries()].sort((a, b) => a[0] - b[0]);
  const [week, setWeek] = useState<number | null>(null);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(games.map((g) => [g.id, g.likes])));
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      setLiked(new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]")));
    } catch {}
  }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  async function like(id: string) {
    const was = liked.has(id);
    const next = new Set(liked);
    if (was) next.delete(id);
    else next.add(id);
    setLiked(next);
    setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + (was ? -1 : 1)) }));
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {}
    const r = await likeGameAction(id);
    if (!r.ok) {
      // نرجّع الحالة كما كانت
      setLiked(liked);
      setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + (was ? 1 : -1)) }));
      setMsg(r.error);
    } else if (r.likes !== null) setCounts((c) => ({ ...c, [id]: r.likes! }));
  }

  const shown = week === null ? games : games.filter((g) => g.week_number === week);

  return (
    <>
      {weeks.length > 1 && (
        <div className="gm-chips" role="group" aria-label="حسب الأسبوع">
          <button type="button" aria-pressed={week === null} onClick={() => setWeek(null)}>
            كل الألعاب
          </button>
          {weeks.map(([n, t]) => (
            <button key={n} type="button" aria-pressed={week === n} onClick={() => setWeek(n)}>
              الأسبوع {n} · {t}
            </button>
          ))}
        </div>
      )}

      <ul className="gm-grid">
        {shown.map((g, i) => {
          const on = liked.has(g.id);
          return (
            <li key={g.id} className="gm-card">
              <div className="gm-cover" style={{ ["--c" as string]: COLORS[(g.title.length + i) % COLORS.length] }}>
                {g.cover_url ? <img src={g.cover_url} alt={`صورة من لعبة ${g.title}`} loading="lazy" /> : <span aria-hidden="true">{ICONS[[...g.title].reduce((n, ch) => n + ch.charCodeAt(0), 0) % ICONS.length]}</span>}
                <em>الأسبوع {g.week_number}</em>
              </div>
              <div className="gm-body">
                <h2>{g.title}</h2>
                <p className="gm-by">
                  من صنع <Link href={`/portfolio/${g.username}`}>{g.first_name}</Link>
                </p>
                {g.description && <p className="gm-desc">{g.description}</p>}
              </div>
              <div className="gm-foot">
                {g.game_url ? (
                  <a className="gm-play" href={g.game_url} target="_blank" rel="noopener noreferrer nofollow">
                    ▶ العب
                  </a>
                ) : (
                  <Link className="gm-play ghost" href={`/portfolio/${g.username}`}>
                    ملف الإنجاز
                  </Link>
                )}
                <button
                  type="button"
                  className={`gm-like${on ? " on" : ""}`}
                  aria-pressed={on}
                  aria-label={`${on ? "إلغاء الإعجاب" : "إعجاب"} بلعبة ${g.title}`}
                  onClick={() => like(g.id)}
                >
                  <span aria-hidden="true">{on ? "❤️" : "🤍"}</span>
                  {counts[g.id] ?? 0}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="gm-toast" role="status" data-show={!!msg}>
        {msg}
      </div>
    </>
  );
}
