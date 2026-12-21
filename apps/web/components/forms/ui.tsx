"use client";
// عناصر النماذج بهوية قبس — نفس شكل نموذج «تواصل معنا» في التصميم
import { useState, type CSSProperties, type ReactNode } from "react";

export const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "15px 50px 15px 16px",
  borderRadius: "14px",
  border: "1px solid #E2D7C8",
  background: "#FAF5ED",
  fontFamily: "'Tajawal', sans-serif",
  fontSize: "16px",
  color: "#2A1E3A",
};

const labelStyle: CSSProperties = { fontSize: "15px", fontWeight: 700, color: "#2A1E3A" };

export function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#8C7FA3"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const icons = {
  user: (
    <Icon>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </Icon>
  ),
  reach: (
    <Icon>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7l8 6 8-6" />
    </Icon>
  ),
  phone: (
    <Icon>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </Icon>
  ),
  message: (
    <Icon>
      <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />
    </Icon>
  ),
  pin: (
    <Icon>
      <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
      <circle cx="12" cy="11" r="2.2" />
    </Icon>
  ),
};

export function Field({
  id,
  label,
  hint,
  icon,
  error,
  top,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  error?: string;
  top?: boolean;
  children: ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: 0 }}>
      <label htmlFor={id} style={labelStyle}>
        {label}
        {hint && (
          <span style={{ fontWeight: 400, color: "#6A5A8C", marginInlineStart: "8px", fontSize: "14px" }}>{hint}</span>
        )}
      </label>
      <div style={{ position: "relative" }} className={error ? "has-error" : undefined}>
        {icon && (
          <span
            style={{
              position: "absolute",
              right: "16px",
              top: top ? "16px" : "50%",
              marginTop: top ? 0 : "-10px",
              display: "flex",
              pointerEvents: "none",
            }}
          >
            {icon}
          </span>
        )}
        {children}
      </div>
      {error && (
        <span id={`${id}-error`} role="alert" style={{ fontSize: "14px", color: "#B42318" }}>
          {error}
        </span>
      )}
    </div>
  );
}

/** أزرار اختيار بشكل «حبوب» — مثل «أتواصل بصفتي» */
export function Pills<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  error,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T | undefined;
  onChange: (v: T) => void;
  error?: string;
}) {
  return (
    <fieldset style={{ margin: 0, padding: 0, border: "none", display: "flex", flexDirection: "column", gap: "12px" }}>
      <legend style={{ padding: 0, marginBottom: "12px", ...labelStyle }}>{legend}</legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={String(o.value)}
              className="pill"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 18px",
                borderRadius: "999px",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: 500,
                border: on ? "1.5px solid #4B2E83" : "1px solid #E2D7C8",
                background: on ? "#4B2E83" : "#FAF5ED",
                color: on ? "#FFFFFF" : "#2A1E3A",
                transition: "background-color .25s, color .25s, border-color .25s",
              }}
            >
              <input
                type="radio"
                name={name}
                checked={on}
                onChange={() => onChange(o.value)}
                style={{ position: "absolute", opacity: 0, width: "1px", height: "1px" }}
              />
              {o.icon && <span style={{ display: "flex", color: on ? "#F9B562" : "#8C7FA3" }}>{o.icon}</span>}
              {o.label}
            </label>
          );
        })}
      </div>
      {error && (
        <span role="alert" style={{ fontSize: "14px", color: "#B42318" }}>
          {error}
        </span>
      )}
    </fieldset>
  );
}

/** حقل مخفي ضد البوتات (الإنسان لا يراه ولا يعبّيه) */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        clipPath: "inset(50%)",
        opacity: 0,
        pointerEvents: "none",
      }}
    >
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button
      className="btn"
      type="submit"
      disabled={pending}
      aria-busy={pending}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: "#F9B562",
        color: "#1E1138",
        padding: "16px 30px",
        borderRadius: "999px",
        border: "none",
        fontFamily: "'Tajawal', sans-serif",
        fontWeight: 700,
        fontSize: "17px",
        cursor: pending ? "progress" : "pointer",
        opacity: pending ? 0.75 : 1,
      }}
    >
      {pending ? "جارٍ الإرسال…" : children}
      {pending ? (
        <span className="spin" aria-hidden="true" />
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1E1138"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      )}
    </button>
  );
}

/** رسالة النجاح: شعلة تشتعل — «وصل قبسك» */
export function SuccessCard({ title, text, onReset }: { title: string; text: string; onReset?: () => void }) {
  return (
    <div
      role="status"
      className="form-success"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "14px",
        padding: "36px",
        borderRadius: "24px",
        background: "#FAF5ED",
        border: "1px solid #EDE5DA",
      }}
    >
      <img
        className="success-flame"
        src="/brand/flame.svg"
        alt=""
        aria-hidden="true"
        style={{ width: "34px", height: "auto" }}
      />
      <h3 style={{ margin: 0, fontFamily: "'El Messiri', serif", fontSize: "24px", fontWeight: 600, color: "#2A1E3A" }}>
        {title}
      </h3>
      <p style={{ margin: 0, fontSize: "16px", lineHeight: 1.85, color: "#4F4562", maxWidth: "46ch" }}>{text}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="ulink"
          style={{
            background: "none",
            border: "none",
            padding: "6px 0",
            color: "#4B2E83",
            fontFamily: "'Tajawal', sans-serif",
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          إرسال رسالة أخرى
        </button>
      )}
    </div>
  );
}

type Status = "idle" | "pending" | "success" | "error";

/** إرسال أي نموذج إلى /api/forms مع تتبّع الحالة والأخطاء */
export function useFormSubmit(type: "interest" | "message") {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(data: Record<string, unknown>) {
    setStatus("pending");
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, data }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(json.fields ?? {})) fe[k] = (v as string[])[0];
        setFieldErrors(fe);
        setError(json.error ?? "صار خطأ، جرّب مرة ثانية.");
        setStatus("error");
        return false;
      }
      setStatus("success");
      return true;
    } catch {
      setError("تعذّر الاتصال. تأكد من الإنترنت وجرّب مرة ثانية.");
      setStatus("error");
      return false;
    }
  }

  return { status, error, fieldErrors, setFieldErrors, submit, reset: () => setStatus("idle") };
}
