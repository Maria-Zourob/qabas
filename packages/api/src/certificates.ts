import { DEFAULT_PROGRAM, type Certificate, type CertificateCheck } from "@qabas/shared";
import { unwrap, type Db } from "./client";

export async function listCertificates(db: Db) {
  return unwrap(await db.from("certificates").select("*").order("issued_at", { ascending: false })) as Certificate[];
}

export async function issueCertificate(db: Db, studentId: string, weeksDone: number, me: string, program = DEFAULT_PROGRAM) {
  return unwrap(
    await db
      .from("certificates")
      .upsert({ student_id: studentId, program, weeks_done: weeksDone, issued_by: me, revoked: false }, { onConflict: "student_id,program" })
      .select()
      .single(),
  ) as Certificate;
}

export async function setCertificateRevoked(db: Db, id: string, revoked: boolean) {
  return unwrap(await db.from("certificates").update({ revoked }).eq("id", id).select().single()) as Certificate;
}

/** التحقق العام (رمز QR) — يعمل بدون تسجيل دخول */
export async function verifyCertificate(db: Db, code: string) {
  return unwrap(await db.rpc("verify_certificate", { p_code: code })) as CertificateCheck | null;
}
