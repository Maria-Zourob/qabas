// أدوات مشتركة للوحة: الأيقونات، الشعلات، التواريخ، وأنواع السياق
import type { TaskKind } from "@qabas/shared";
import type { ReactNode } from "react";
import type { BoardData, BoardTask } from "@/lib/platform/data";

export type Viewer = { id: string; role: "admin" | "mentor" | "student"; name: string };
export type BoardCtx = { me: Viewer; data: BoardData; nameOf: (id: string | null) => string };

const svg = (d: ReactNode, size = 14) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

export const Icon = {
  report: svg(<><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h5M9 8h3" /></>),
  prep: svg(<><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M8 7h7" /></>),
  follow: svg(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5" /><path d="M17 8l2 2 3-3" /></>),
  other: svg(<><path d="M12 3v18M3 12h18" /></>),
  people: svg(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.3 3.5 5" /></>),
  chart: svg(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>),
  clock: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  chat: svg(<><path d="M4 5h16v11H9l-5 4z" /></>),
  photo: svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 8" /></>),
  close: svg(<><path d="M6 6l12 12M18 6L6 18" /></>, 18),
  edit: svg(<><path d="M4 20h4L19 9l-4-4L4 16z" /></>),
  trash: svg(<><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></>),
  check: svg(<><path d="M5 12l5 5 9-10" /></>),
  lock: svg(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  dot: svg(<circle cx="12" cy="12" r="3" fill="currentColor" />),
};

const KIND_ICON: Record<TaskKind, ReactNode> = {
  session_report: Icon.report,
  prep: Icon.prep,
  follow_up: Icon.follow,
  other: Icon.other,
};
export const kindIcon = (k: TaskKind) => KIND_ICON[k];

const today = () => new Date().toISOString().slice(0, 10);
export const isOverdue = (t: BoardTask) => !!t.due_date && t.status !== "done" && t.due_date < today();

export const fmtDay = (d: string | null) =>
  d ? new Date(d.length === 10 ? d + "T12:00:00" : d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" }) : "";

export const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("ar-EG-u-nu-latn", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function Flames({ value, size = 14, onPick }: { value: number; size?: number; onPick?: (n: number) => void }) {
  return (
    <span className={`bd-flames${onPick ? " pick" : ""}`} role={onPick ? "radiogroup" : undefined} aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((i) =>
        onPick ? (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} من 5`} onClick={() => onPick(i)}>
            <img src="/brand/flame.svg" alt="" style={{ width: size * 0.62, height: size, opacity: i <= value ? 1 : 0.2 }} />
          </button>
        ) : (
          <img key={i} src="/brand/flame.svg" alt="" style={{ width: size * 0.62, height: size, opacity: i <= value ? 1 : 0.18 }} />
        ),
      )}
    </span>
  );
}
