import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "padelbook.com";

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);

  const hostname = request.headers.get("host") || "";
  const url = request.nextUrl.clone();

  // Strip port for local dev
  const hostWithoutPort = hostname.replace(/:.*/, "");

  // Detect subdomain
  const isRootDomain =
    hostWithoutPort === ROOT_DOMAIN ||
    hostWithoutPort === `www.${ROOT_DOMAIN}` ||
    hostWithoutPort === "localhost";

  if (!isRootDomain) {
    // Extract slug from subdomain
    const slug = hostWithoutPort.replace(`.${ROOT_DOMAIN}`, "");

    // Rewrite to /[slug]/... routes
    url.pathname = `/${slug}${url.pathname}`;
    const rewritten = NextResponse.rewrite(url);

    // Copy auth cookies from supabaseResponse
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      rewritten.cookies.set(cookie.name, cookie.value);
    });

    return rewritten;
  }

  // Root domain: protect dashboard routes
  const isDashboard = url.pathname.startsWith("/dashboard");
  const isAuthRoute =
    url.pathname.startsWith("/login") ||
    url.pathname.startsWith("/register") ||
    url.pathname.startsWith("/onboarding");

  if (isDashboard && !user) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && user) {
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
