import { profileUpdateSchema, type Profile, type ProfileUpdate } from "@qabas/shared";
import { ApiError, unwrap, type Db } from "./client";

export async function getMyProfile(db: Db): Promise<Profile | null> {
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) return null;
  return unwrap(await db.from("profiles").select("*").eq("id", auth.user.id).single()) as Profile;
}

export async function updateMyProfile(db: Db, input: ProfileUpdate) {
  const v = profileUpdateSchema.parse(input);
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) throw new ApiError("سجّل الدخول أولًا");
  return unwrap(
    await db
      .from("profiles")
      .update({ full_name: v.fullName, bio: v.bio })
      .eq("id", auth.user.id)
      .select()
      .single(),
  ) as Profile;
}

/**
 * رفع الصورة الشخصية. مرّري ملفًا مضغوطًا مسبقًا (WebP بعرض 400px تقريبًا) —
 * الضغط يختلف بين المتصفح والتطبيق، لذلك يتم في الواجهة.
 */
export async function uploadAvatar(db: Db, file: Blob) {
  const { data: auth } = await db.auth.getUser();
  if (!auth.user) throw new ApiError("سجّل الدخول أولًا");
  const path = `${auth.user.id}/avatar-${Date.now()}.webp`;
  unwrap(await db.storage.from("avatars").upload(path, file, { contentType: "image/webp", upsert: true }));
  unwrap(await db.from("profiles").update({ avatar_path: path }).eq("id", auth.user.id).select().single());
  return path;
}

/** رابط مؤقت لعرض صورة من bucket خاص */
export async function signedImageUrl(db: Db, bucket: "avatars" | "submissions", path: string, seconds = 3600) {
  const { data, error } = await db.storage.from(bucket).createSignedUrl(path, seconds);
  if (error) return null;
  return data.signedUrl;
}

// ---- الإدارة ----
export async function listProfiles(db: Db, filter?: { role?: Profile["role"]; groupId?: string }) {
  let q = db.from("profiles").select("*").order("full_name");
  if (filter?.role) q = q.eq("role", filter.role);
  if (filter?.groupId) q = q.eq("group_id", filter.groupId);
  return unwrap(await q) as Profile[];
}

export async function adminUpdateProfile(
  db: Db,
  id: string,
  patch: Partial<Pick<Profile, "role" | "group_id" | "grade" | "area" | "public_portfolio" | "full_name">>,
) {
  return unwrap(await db.from("profiles").update(patch).eq("id", id).select().single()) as Profile;
}
