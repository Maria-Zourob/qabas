"use client";
// نموذج «راسلنا» في صفحة تواصل معنا — رسالة عامة، أو انضمام للفريق، أو شراكة حسب «أتواصل بصفتي»
// الروابط تختار الصفة تلقائيًا: /contact?as=partner  ·  /contact?as=volunteer
import { messageFormSchema, type SenderType } from "@qabas/shared";
import { useEffect, useState, type FormEvent } from "react";
import { Field, Honeypot, icons, inputStyle, Pills, SubmitButton, SuccessCard, useFormSubmit } from "./ui";

const svg = (children: React.ReactNode) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const WHO: { value: SenderType; label: string; icon: React.ReactNode; placeholder: string }[] = [
  {
    value: "parent",
    label: "طالب أو ولي أمر",
    icon: svg(
      <>
        <path d="M3 9l9-4 9 4-9 4-9-4z" />
        <path d="M7 11v4c0 1.5 2.5 3 5 3s5-1.5 5-3v-4" />
      </>,
    ),
    placeholder: "سؤالك عن البرنامج، أو أي شيء تحب أن تعرفه…",
  },
  {
    value: "partner",
    label: "مؤسسة أو شريك",
    icon: svg(
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
      </>,
    ),
    placeholder: "عرّفنا بمؤسستك، وبأي شكل تحب أن تكون شريكًا لدفعة…",
  },
  {
    value: "volunteer",
    label: "متطوّع أو مدرّب",
    icon: svg(<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />),
    placeholder: "عرّفنا بنفسك، وبالدور الذي تحب أن تأخذه معنا…",
  },
  {
    value: "other",
    label: "غير ذلك",
    icon: svg(
      <>
        <circle cx="6" cy="12" r="1.4" />
        <circle cx="12" cy="12" r="1.4" />
        <circle cx="18" cy="12" r="1.4" />
      </>,
    ),
    placeholder: "اكتب رسالتك هنا…",
  },
];

export function ContactForm() {
  const [who, setWho] = useState<SenderType>("parent");
  const [name, setName] = useState("");
  const [reach, setReach] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const { status, error, fieldErrors, setFieldErrors, submit, reset } = useFormSubmit("message");

  // ?as=partner أو ?as=volunteer من أزرار «ابدأ شراكة» و«انضم إلينا»
  useEffect(() => {
    const as = new URLSearchParams(window.location.search).get("as");
    if (as && WHO.some((w) => w.value === as)) setWho(as as SenderType);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const data = { who, name, reach, body, website };
    const check = messageFormSchema.safeParse(data);
    if (!check.success) {
      const fe: Record<string, string> = {};
      for (const [k, v] of Object.entries(check.error.flatten().fieldErrors)) fe[k] = (v as string[])[0];
      setFieldErrors(fe);
      document.getElementById(Object.keys(fe)[0] === "body" ? "msg" : Object.keys(fe)[0])?.focus();
      return;
    }
    const ok = await submit(data);
    if (ok) {
      setName("");
      setReach("");
      setBody("");
    }
  }

  const current = WHO.find((w) => w.value === who)!;

  return (
    <div
      style={{
        flex: "2 1 560px",
        minWidth: "0",
        display: "flex",
        flexDirection: "column",
        gap: "26px",
        paddingTop: "32px",
        borderTop: "1px solid #E2D7C8",
      }}
    >
      {status === "success" ? (
        <SuccessCard
          title="وصلت رسالتك"
          text="شكرًا لأنك كتبت لنا. يقرأ الفريق كل رسالة، ويصلك الرد على الإيميل أو الواتساب الذي تركته في أقرب وقت."
          onReset={reset}
        />
      ) : (
        <form
          onSubmit={onSubmit}
          noValidate
          style={{ display: "flex", flexDirection: "column", gap: "26px", position: "relative" }}
        >
          <Pills legend="أتواصل بصفتي" name="who" options={WHO} value={who} onChange={setWho} />
          <div
            className="two"
            style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "20px" }}
          >
            <Field id="name" label="الاسم" icon={icons.user} error={fieldErrors.name}>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!fieldErrors.name}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                style={inputStyle}
              />
            </Field>
            <Field id="reach" label="الإيميل أو رقم واتساب" icon={icons.reach} error={fieldErrors.reach}>
              <input
                id="reach"
                type="text"
                inputMode="email"
                autoComplete="email"
                dir="ltr"
                value={reach}
                onChange={(e) => setReach(e.target.value)}
                aria-invalid={!!fieldErrors.reach}
                aria-describedby={fieldErrors.reach ? "reach-error" : undefined}
                style={{ ...inputStyle, textAlign: "right" }}
              />
            </Field>
          </div>
          <Field id="msg" label="رسالتك" icon={icons.message} top error={fieldErrors.body}>
            <textarea
              id="msg"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={current.placeholder}
              aria-invalid={!!fieldErrors.body}
              aria-describedby={fieldErrors.body ? "msg-error" : undefined}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </Field>
          <Honeypot value={website} onChange={setWebsite} />
          {status === "error" && error && (
            <p role="alert" style={{ margin: 0, fontSize: "15px", color: "#B42318" }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px" }}>
            <SubmitButton pending={status === "pending"}>أرسل الرسالة</SubmitButton>
            <span style={{ fontSize: "15px", color: "#6A5A8C" }}>لن نشارك بياناتك مع أي جهة.</span>
          </div>
        </form>
      )}
    </div>
  );
}
