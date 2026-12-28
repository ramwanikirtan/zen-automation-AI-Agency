import "server-only";
import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import { sessionCookie } from "./supabase/session";

/** A database client that acts as the signed-in person, so Row Level Security applies. */
export async function sessionClient() {
  const store = await cookies();
  return createServerClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages cannot set cookies. proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/**
 * The gate for every dashboard page and action: returns the admin and their database
 * client, or goes to the login page. It asks Supabase each time, so an account that
 * lost its admin role is out at once.
 */
export const requireAdmin = cache(async () => {
  const db = await sessionClient();
  const { data } = await db.auth.getUser();
  if (data.user?.app_metadata.role !== "admin") redirect("/admin/login");
  return { db, user: data.user };
});
