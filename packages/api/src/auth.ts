import { loginSchema, type LoginInput } from "@qabas/shared";
import { ApiError, type Db } from "./client";

// الطلاب يدخلون باسم مستخدم؛ نحوّله لإيميل داخلي لا يراه الطالب.
// أعضاء الفريق يقدرون يدخلون بإيميلهم الحقيقي (إذا احتوى @ نستخدمه كما هو).
export function usernameToEmail(usernameOrEmail: string, internalDomain: string) {
  const v = usernameOrEmail.trim().toLowerCase();
  return v.includes("@") ? v : `${v}@${internalDomain}`;
}

export async function signIn(db: Db, input: LoginInput, internalDomain: string) {
  const isEmail = input.username.includes("@");
  const parsed = isEmail ? input : loginSchema.parse(input);
  const { data, error } = await db.auth.signInWithPassword({
    email: usernameToEmail(parsed.username, internalDomain),
    password: parsed.password,
  });
  if (error) throw new ApiError("اسم المستخدم أو كلمة السر غير صحيحة", error.code);
  return data.session;
}

export async function signOut(db: Db) {
  await db.auth.signOut();
}

export async function changePassword(db: Db, newPassword: string) {
  if (newPassword.length < 8) throw new ApiError("كلمة السر لازم تكون 8 أحرف على الأقل");
  const { error } = await db.auth.updateUser({ password: newPassword });
  if (error) throw new ApiError(error.message, error.code);
}
