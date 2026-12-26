"use client";

// جرس الإشعارات 🔔 — يجلب الإشعارات عند الفتح، وكل دقيقة، ولما يرجع المستخدم للتبويب.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getNotificationsAction, markNotificationsReadAction } from "@/app/(platform)/actions";
import { timeAgo, type Notice } from "@/lib/platform/notifications";

const KIND_ICON: Record<string, string> = {
  submission_new: "🎮",
  submission_reviewed: "🔥",
  submission_changes: "✏️",
  task_new: "📌",
  task_review: "📝",
  task_done: "✅",
  task_comment: "💬",
  week_published: "✨",
  application_new: "📥",
  message_new: "✉️",
};

export function Bell({ role }: { role: "admin" | "mentor" | "student" }) {
  const router = useRouter();
  const [items, setItems] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const r = await getNotificationsAction(role);
    if (r.ok) {
      setItems(r.items);
      setNow(Date.now());
    }
  }, [role]);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => document.visibilityState === "visible" && void load(), 60_000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // إغلاق بالضغط برّا أو Esc
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", click);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const unread = items.filter((n) => !n.read_at).length;
  const stamp = new Date().toISOString();

  async function go(n: Notice) {
    if (!n.read_at) {
      setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, read_at: stamp } : x)));
      void markNotificationsReadAction([n.id]);
    }
    setOpen(false);
    if (n.link) router.push(n.link);
  }
  async function readAll() {
    setItems((xs) => xs.map((x) => (x.read_at ? x : { ...x, read_at: stamp })));
    await markNotificationsReadAction();
  }

  return (
    <div className="nt" ref={box}>
      <button
        type="button"
        className="nt-btn"
        aria-label={unread ? `الإشعارات: ${unread} جديدة` : "الإشعارات"}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          if (!open) void load();
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && <span className="nt-dot">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="nt-panel" role="dialog" aria-label="الإشعارات">
          <header>
            <b>الإشعارات</b>
            {unread > 0 && (
              <button type="button" onClick={readAll}>
                تعليم الكل كمقروء
              </button>
            )}
          </header>
          {!items.length ? (
            <p className="nt-empty">لا إشعارات بعد — كل شي هادي 🌙</p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id}>
                  <button type="button" className={`nt-item${n.read_at ? "" : " new"}`} onClick={() => go(n)}>
                    <span className="nt-ic" aria-hidden="true">{KIND_ICON[n.kind] ?? "🔔"}</span>
                    <span className="nt-txt">
                      <b>{n.title}</b>
                      {n.body && <span>{n.body}</span>}
                      <small>{timeAgo(n.created_at, now)}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
