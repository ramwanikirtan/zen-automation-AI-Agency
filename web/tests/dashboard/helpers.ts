import { randomUUID } from "node:crypto";
import { test as base, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile(".env.local");
export const server = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export interface Account { id: string; email: string; password: string }

export async function signIn(page: Page, account: { email: string; password: string }) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** Gives a test its own accounts and leads, and removes them afterwards. */
export const test = base.extend<{
  tag: string;
  account: (role?: "admin") => Promise<Account>;
  lead: (values?: Record<string, unknown>) => Promise<{ id: string; email: string }>;
}>({
  // A made-up visitor address, so tests do not use up the attempts of this computer.
  extraHTTPHeaders: async ({}, provide) => provide({ "x-forwarded-for": `test-${randomUUID()}` }),
  tag: async ({}, provide) => provide(randomUUID().slice(0, 8)),
  account: async ({}, provide) => {
    const made: string[] = [];
    await provide(async (role) => {
      const email = `dashboard-test-${randomUUID()}@example.com`, password = randomUUID();
      const { data, error } = await server.auth.admin.createUser({ email, password, email_confirm: true, app_metadata: role ? { role } : {} });
      if (error) throw error;
      made.push(data.user.id);
      return { id: data.user.id, email, password };
    });
    for (const id of made) await server.auth.admin.deleteUser(id);
  },
  lead: async ({ tag }, provide) => {
    const made: string[] = [];
    await provide(async (values = {}) => {
      const row = { type: "project", name: `Test ${tag}`, email: `${tag}@example.com`, message: `Message ${tag}`, ...values };
      const { data } = await server.from("leads").insert(row).select("id, email").single().throwOnError();
      made.push(data.id);
      return data as { id: string; email: string };
    });
    await server.from("leads").delete().in("id", made).throwOnError();
  },
});
export { expect };
