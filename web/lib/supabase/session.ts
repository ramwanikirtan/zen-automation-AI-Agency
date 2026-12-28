import type { CookieOptionsWithName } from "@supabase/ssr";

/** The login cookie: out of reach for scripts, and only sent to the dashboard. */
export const sessionCookie: CookieOptionsWithName = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
