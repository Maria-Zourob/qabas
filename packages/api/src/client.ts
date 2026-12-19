import type { SupabaseClient } from "@supabase/supabase-js";

// كل دوال الـ API تأخذ الـ client كأول مُعامل.
// الموقع يمرّر client الخاص بـ Next (@supabase/ssr)، والتطبيق لاحقًا يمرّر client الخاص بـ Expo.
export type Db = SupabaseClient;

export class ApiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
  }
}

export function unwrap<T>(res: { data: T | null; error: { message: string; code?: string } | null }): T {
  if (res.error) throw new ApiError(res.error.message, res.error.code);
  return res.data as T;
}
