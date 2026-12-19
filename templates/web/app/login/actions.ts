"use server";
// مثال على «طبقة رفيعة»: الـ Server Action لا يحتوي منطقًا، فقط يستدعي @qabas/api
import { signIn } from "@qabas/api";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(_: unknown, formData: FormData) {
  const db = await createClient();
  try {
    await signIn(
      db,
      { username: String(formData.get("username")), password: String(formData.get("password")) },
      process.env.NEXT_PUBLIC_INTERNAL_EMAIL_DOMAIN!,
    );
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect(String(formData.get("next") || "/student"));
}
