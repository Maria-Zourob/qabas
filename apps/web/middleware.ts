// حماية صفحات المنصة حسب الدور (في الوضع الحقيقي فقط).
// الحماية الحقيقية في RLS داخل القاعدة — هذا يوجّه المستخدم للصفحة الصحيحة ويجدّد الجلسة.
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LIVE, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/platform/env";

const AREA_ROLES: Record<string, string[]> = {
  "/admin": ["admin"],
  "/mentor": ["admin", "mentor"],
  "/student": ["student"],
  "/account": ["admin", "mentor", "student"],
  "/board": ["admin", "mentor"],
};
const HOME: Record<string, string> = { admin: "/admin", mentor: "/mentor", student: "/student" };

export async function middleware(request: NextRequest) {
  if (!LIVE) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const area = Object.keys(AREA_ROLES).find((p) => path === p || path.startsWith(p + "/"));

  // الداخل أصلًا لا يحتاج صفحة الدخول
  if (path === "/login" && user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile) return NextResponse.redirect(new URL(HOME[profile.role], request.url));
    return response;
  }
  if (!area) return response;

  if (!user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || !AREA_ROLES[area].includes(profile.role)) {
    return NextResponse.redirect(new URL(HOME[profile?.role ?? "student"], request.url));
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/mentor/:path*", "/student/:path*", "/account/:path*", "/board/:path*", "/login"],
};
