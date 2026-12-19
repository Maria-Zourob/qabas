// حماية الصفحات حسب الدور. الحماية الحقيقية في RLS — هذا فقط لتوجيه المستخدم للصفحة الصحيحة.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const AREA_ROLES: Record<string, string[]> = {
  "/admin": ["admin"],
  "/mentor": ["admin", "mentor"],
  "/student": ["student"],
};

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const area = Object.keys(AREA_ROLES).find((p) => path.startsWith(p));
  if (!area) return response;

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || !AREA_ROLES[area].includes(profile.role)) {
    const url = request.nextUrl.clone();
    url.pathname = profile?.role === "student" ? "/student" : profile?.role === "mentor" ? "/mentor" : "/admin";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/mentor/:path*", "/student/:path*"],
};
