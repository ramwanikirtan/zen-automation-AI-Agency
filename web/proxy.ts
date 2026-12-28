import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie } from "@/lib/supabase/session";

const OPEN = ["/admin/login", "/admin/forgot", "/admin/confirm"];

/**
 * Refreshes the login and sends logged-out visitors to the login page. This is only the
 * first gate: every page and action checks again with requireAdmin().
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  let signedIn = false;

  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookieOptions: sessionCookie,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list, headers) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
        },
      },
    });
    signedIn = Boolean((await supabase.auth.getClaims()).data?.claims);
  }

  if (!signedIn && !OPEN.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
