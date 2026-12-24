"use client";
// «سجّل اهتمامك» بالبرنامج الأول — يعبّيه ولي الأمر أو الطالب بوجوده
import { AREAS, interestFormSchema } from "@qabas/shared";
import { useState, type FormEvent } from "react";
import { Field, Honeypot, icons, inputStyle, Pills, SubmitButton, SuccessCard, useFormSubmit } from "./ui";

const ID: Record<string, string> = {
  studentName: "studentName",
  grade: "grade-8",
  area: "area",
  guardianName: "guardianName",
  guardianPhone: "guardianPhone",
  hasPhoneAtHome: "phone-yes",
  guardianConsent: "consent",
};

export function InterestForm() {
  const [f, setF] = useState({
    studentName: "",
    grade: undefined as 8 | 9 | undefined,
    area: "",
    guardianName: "",
    guardianPhone: "",
    hasPhoneAtHome: undefined as boolean | undefined,
    notes: "",
    guardianConsent: false,
    website: "",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const { status, error, fieldErrors, setFieldErrors, submit } = useFormSubmit("interest");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const check = interestFormSchema.safeParse(f);
    if (!check.success) {
      const fe: Record<string, string> = {};
      for (const [k, v] of Object.entries(check.error.flatten().fieldErrors)) fe[k] = (v as string[])[0];
      if (f.grade === undefined) fe.grade = "اختر الصف";
      if (f.hasPhoneAtHome === undefined) fe.hasPhoneAtHome = "اختر إجابة";
      setFieldErrors(fe);
      const first = Object.keys(ID).find((k) => fe[k]);
      if (first) document.getElementById(ID[first])?.focus();
      return;
    }
    await submit(f);
  }

  if (status === "success") {
    return (
      <SuccessCard
        title="سجّلنا اهتمامك"
        text="شكرًا لك. التقديم لم يُفتح بعد، ولما يُفتح نتواصل مع ولي الأمر على الرقم الذي تركته لنرتّب الخطوة التالية: طلب التقديم والمقابلة."
      />
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: "26px",
        padding: "36px",
        borderRadius: "28px",
        background: "#FFFFFF",
        border: "1px solid #EDE5DA",
      }}
      className="interest-form"
    >
      <h2 style={{ margin: 0, fontFamily: "'El Messiri', serif", fontSize: "22px", fontWeight: 600, color: "#4B2E83" }}>
        بيانات الطالب
      </h2>
      <Field id="studentName" label="اسم الطالب" icon={icons.user} error={fieldErrors.studentName}>
        <input
          id="studentName"
          type="text"
          autoComplete="off"
          value={f.studentName}
          onChange={(e) => set("studentName", e.target.value)}
          aria-invalid={!!fieldErrors.studentName}
          style={inputStyle}
        />
      </Field>
      <Pills
        legend="الصف"
        name="grade"
        options={[
          { value: 8, label: "الصف الثامن" },
          { value: 9, label: "الصف التاسع" },
        ]}
        value={f.grade}
        onChange={(v) => set("grade", v as 8 | 9)}
        error={fieldErrors.grade}
      />
      <Field id="area" label="المنطقة" icon={icons.pin} error={fieldErrors.area}>
        <select
          id="area"
          value={f.area}
          onChange={(e) => set("area", e.target.value)}
          aria-invalid={!!fieldErrors.area}
          style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}
        >
          <option value="" disabled>
            اختر المنطقة
          </option>
          {AREAS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </Field>

      <h2
        style={{
          margin: "10px 0 0",
          paddingTop: "26px",
          borderTop: "1px solid #EDE5DA",
          fontFamily: "'El Messiri', serif",
          fontSize: "22px",
          fontWeight: 600,
          color: "#4B2E83",
        }}
      >
        بيانات ولي الأمر
      </h2>
      <div className="two" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "20px" }}>
        <Field id="guardianName" label="اسم ولي الأمر" icon={icons.user} error={fieldErrors.guardianName}>
          <input
            id="guardianName"
            type="text"
            autoComplete="name"
            value={f.guardianName}
            onChange={(e) => set("guardianName", e.target.value)}
            aria-invalid={!!fieldErrors.guardianName}
            style={inputStyle}
          />
        </Field>
        <Field id="guardianPhone" label="رقم الجوال (واتساب)" icon={icons.phone} error={fieldErrors.guardianPhone}>
          <input
            id="guardianPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="059 000 0000"
            value={f.guardianPhone}
            onChange={(e) => set("guardianPhone", e.target.value)}
            aria-invalid={!!fieldErrors.guardianPhone}
            style={{ ...inputStyle, textAlign: "right" }}
          />
        </Field>
      </div>
      <Pills
        legend="هل يوجد في البيت جوال يقدر الطالب يستخدمه للتعلّم؟"
        name="phoneAtHome"
        options={[
          { value: "yes", label: "نعم" },
          { value: "no", label: "لا" },
        ]}
        value={f.hasPhoneAtHome === undefined ? undefined : f.hasPhoneAtHome ? "yes" : "no"}
        onChange={(v) => set("hasPhoneAtHome", v === "yes")}
        error={fieldErrors.hasPhoneAtHome}
      />
      <Field id="notes" label="ملاحظات" hint="(اختياري)" icon={icons.message} top>
        <textarea
          id="notes"
          rows={3}
          value={f.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="أي شيء تحب أن نعرفه عن الطالب…"
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </Field>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <label
          htmlFor="consent"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            cursor: "pointer",
            fontSize: "15px",
            lineHeight: 1.8,
            color: "#2A1E3A",
          }}
        >
          <input
            id="consent"
            type="checkbox"
            checked={f.guardianConsent}
            onChange={(e) => set("guardianConsent", e.target.checked)}
            style={{ width: "20px", height: "20px", marginTop: "4px", accentColor: "#4B2E83", flex: "none" }}
          />
          أنا ولي أمر الطالب، وأوافق على تواصل فريق قبس معي بخصوص البرنامج.
        </label>
        {fieldErrors.guardianConsent && (
          <span role="alert" style={{ fontSize: "14px", color: "#B42318" }}>
            {fieldErrors.guardianConsent}
          </span>
        )}
      </div>
      <Honeypot value={f.website} onChange={(v) => set("website", v)} />
      {status === "error" && error && (
        <p role="alert" style={{ margin: 0, fontSize: "15px", color: "#B42318" }}>
          {error}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px" }}>
        <SubmitButton pending={status === "pending"}>سجّل الاهتمام</SubmitButton>
        <span style={{ fontSize: "14px", color: "#6A5A8C" }}>بياناتك عند فريق قبس فقط، ولا نشاركها مع أي جهة.</span>
      </div>
    </form>
  );
}
