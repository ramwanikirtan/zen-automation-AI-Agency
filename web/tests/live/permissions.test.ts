import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

// Tries to break into the real database, as anyone could with the public key.
// It works on its own temporary lead and account, and removes both.

process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const options = { auth: { persistSession: false, autoRefreshToken: false } };

const server = createClient(url, process.env.SUPABASE_SECRET_KEY!, options);
const visitor = createClient(url, publicKey, options);
const nonAdmin = createClient(url, publicKey, options);
const row = { type: "question", name: "Permission test", email: "permission-test@example.com", message: "Temporary" };
let lead = "", note = "", user = "";

beforeAll(async () => {
  lead = (await server.from("leads").insert(row).select("id").single().throwOnError()).data.id;
  note = (await server.from("lead_notes").insert({ lead_id: lead, body: "Temporary" }).select("id").single().throwOnError()).data.id;
  const account = { email: `permission-test-${randomUUID()}@example.com`, password: randomUUID() };
  const created = await server.auth.admin.createUser({ ...account, email_confirm: true });
  if (created.error) throw created.error;
  user = created.data.user.id;
  const { error } = await nonAdmin.auth.signInWithPassword(account);
  if (error) throw error;
}, 30_000);

afterAll(async () => {
  if (lead) await server.from("leads").delete().eq("id", lead).throwOnError();
  if (user) await server.auth.admin.deleteUser(user);
}, 30_000);

const DENIED = "42501";

describe("a logged-out visitor", () => {
  const attempts: [string, () => PromiseLike<{ error: { code: string } | null }>][] = [
    ["read leads", () => visitor.from("leads").select("*")],
    ["read one column", () => visitor.from("leads").select("email")],
    ["count leads", () => visitor.from("leads").select("id", { count: "exact" })],
    ["add a lead", () => visitor.from("leads").insert(row)],
    ["change a lead", () => visitor.from("leads").update({ status: "lost" }).eq("id", lead)],
    ["delete a lead", () => visitor.from("leads").delete().eq("id", lead)],
    ["read notes", () => visitor.from("lead_notes").select("*")],
    ["add a note", () => visitor.from("lead_notes").insert({ lead_id: lead, body: "x" })],
    ["delete a note", () => visitor.from("lead_notes").delete().eq("id", note)],
    ["read the attempt counter", () => visitor.from("rate_limits").select("*")],
    ["use the attempt counter", () => visitor.rpc("allow_attempt", { p_key: "x", p_limit: 1, p_seconds: 60 })],
    ["read the chat of a lead", () => visitor.from("leads").select("chat")],
    ["read what the AI cost", () => visitor.from("ai_spending").select("*")],
    ["use up the AI money", () => visitor.rpc("reserve_ai_spending", { p_amount: 1, p_cap: 1 })],
    ["give back AI money", () => visitor.rpc("return_ai_spending", { p_month: "2020-01-01", p_amount: 1 })],
    ["add a question", () => visitor.from("faqs").insert({ question_en: "x", answer_en: "x" })],
  ];
  test.each(attempts)("cannot %s", async (_, attempt) => {
    expect((await attempt()).error?.code).toBe(DENIED);
  });
});

describe("a signed-in person who is not an admin", () => {
  const rows = async (query: PromiseLike<{ data: unknown; error: unknown }>) => {
    const { data, error } = await query;
    expect(error).toBeNull();
    return data;
  };
  const as: SupabaseClient = nonAdmin;
  test("sees and changes nothing", async () => {
    expect((await as.auth.getUser()).data.user?.id).toBe(user);
    expect(await rows(as.from("leads").select("*"))).toEqual([]);
    expect(await rows(as.from("lead_notes").select("*"))).toEqual([]);
    expect(await rows(as.from("leads").update({ status: "lost" }).eq("id", lead).select("id"))).toEqual([]);
    expect(await rows(as.from("leads").delete().eq("id", lead).select("id"))).toEqual([]);
    expect((await as.from("leads").insert(row)).error?.code).toBe(DENIED);
    expect((await as.from("lead_notes").insert({ lead_id: lead, body: "x" })).error?.code).toBe(DENIED);
  });
  test("cannot make themselves an admin", async () => {
    await as.auth.updateUser({ data: { role: "admin" } });
    await as.auth.refreshSession();
    expect(await rows(as.from("leads").select("*"))).toEqual([]);
  });
});

test("the lead and note survived every attempt", async () => {
  const { data } = await server.from("leads").select("status, lead_notes(id)").eq("id", lead).single().throwOnError();
  expect(data).toEqual({ status: "new", lead_notes: [{ id: note }] });
});
