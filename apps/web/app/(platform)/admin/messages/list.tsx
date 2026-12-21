"use client";
import type { Message } from "@qabas/shared";
import { useState } from "react";
import { markMessageReadAction } from "@/app/(platform)/actions";
import { fmtDate, waLink } from "@/components/platform/shell";

const KINDS = [
  { v: "all", l: "الكل" },
  { v: "contact", l: "تواصل" },
  { v: "join", l: "انضمام للفريق" },
  { v: "partner", l: "شراكة" },
] as const;

export function MessagesList({ initial }: { initial: Message[] }) {
  const [rows, setRows] = useState(initial);
  const [kind, setKind] = useState<(typeof KINDS)[number]["v"]>("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = rows.filter((m) => kind === "all" || m.kind === kind);
  const toggleRead = (id: string, is_read: boolean) => {
    setRows((rs) => rs.map((m) => (m.id === id ? { ...m, is_read } : m)));
    void markMessageReadAction(id, is_read).then((r) => {
      if (!r.ok) setRows((rs) => rs.map((m) => (m.id === id ? { ...m, is_read: !is_read } : m)));
    });
  };

  return (
    <section className="pf-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="pf-chips" role="group" aria-label="نوع الرسالة">
        {KINDS.map((k) => (
          <button key={k.v} type="button" aria-pressed={kind === k.v} onClick={() => setKind(k.v)}>
            {k.l}
            <span>{k.v === "all" ? rows.length : rows.filter((m) => m.kind === k.v).length}</span>
          </button>
        ))}
      </div>
      <ul className="pf-list">
        {shown.map((m) => {
          const isOpen = open === m.id;
          return (
            <li key={m.id} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  setOpen(isOpen ? null : m.id);
                  if (!m.is_read) toggleRead(m.id, true);
                }}
                aria-expanded={isOpen}
                style={{ all: "unset", cursor: "pointer", display: "flex", gap: 14, alignItems: "flex-start" }}
              >
                <span
                  aria-hidden="true"
                  style={{ width: 9, height: 9, marginTop: 8, borderRadius: "50%", flex: "none", background: m.is_read ? "transparent" : "#F9B562" }}
                />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                    <b style={{ fontSize: 15, fontWeight: m.is_read ? 500 : 800 }}>{m.name}</b>
                    <span className="pf-muted">
                      {m.role_interest} · {fmtDate(m.created_at)}
                    </span>
                  </span>
                  <span
                    style={{
                      display: "block",
                      marginTop: 4,
                      color: "#4F4562",
                      fontSize: 14,
                      lineHeight: 1.8,
                      whiteSpace: isOpen ? "normal" : "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {m.body}
                  </span>
                </span>
              </button>
              {isOpen && (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", paddingInlineStart: 23 }}>
                  {m.phone && (
                    <a className="pf-btn sm flame" href={waLink(m.phone, `مرحبًا ${m.name}، معك فريق قبس 🌟`)} target="_blank" rel="noreferrer">
                      ردّ على واتساب
                    </a>
                  )}
                  {m.email && (
                    <a className="pf-btn sm" href={`mailto:${m.email}?subject=${encodeURIComponent("ردّ من فريق قبس")}`}>
                      ردّ بالإيميل
                    </a>
                  )}
                  <button className="pf-btn sm ghost" type="button" onClick={() => toggleRead(m.id, false)}>
                    تعليم كغير مقروءة
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!shown.length && <div className="pf-empty">لا توجد رسائل.</div>}
    </section>
  );
}
