import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";

// Runs the real migrations in a throwaway Postgres and tries to break the permissions.

const ADMIN = "00000000-0000-0000-0000-000000000001";
const OTHER = "00000000-0000-0000-0000-000000000002";
const db = new PGlite();

beforeAll(async () => {
  // The parts of Supabase that the migrations rely on, with its open default grants.
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, raw_app_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated, service_role;
    insert into auth.users values ('${ADMIN}', '{"role":"admin"}'), ('${OTHER}', '{}');
  `);
  const folder = new URL("../../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(folder).sort()) await db.exec(readFileSync(new URL(file, folder), "utf8"));
  await db.exec(`
    insert into public.leads (id, type, name, email, message) values ('${ADMIN}', 'project', 'Eva', 'eva@example.com', 'Hi');
    insert into public.lead_notes (lead_id, body) values ('${ADMIN}', 'Call back');
    delete from public.faqs; delete from public.team_members;
    insert into storage.objects (bucket_id, name) values ('media', 'a.jpg');
    insert into public.faqs (question_en, answer_en, published) values ('Shown', 'a', true), ('Draft', 'a', false);
    insert into public.team_members (name, role_en, published) values ('Shown', 'a', true), ('Draft', 'a', false);
    insert into public.projects (title_en, published) values ('Shown', true), ('Draft', false);
  `);
}, 60_000);

/** Runs one statement as a role, then undoes it. */
async function as(role: string, uid: string, sql: string) {
  let rows: unknown[] = [];
  await db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}; set local test.uid = '${uid}';`);
    rows = (await tx.query(sql)).rows;
    await tx.rollback();
  });
  return rows;
}
const visitor = (sql: string) => as("anon", "", sql);
const nonAdmin = (sql: string) => as("authenticated", OTHER, sql);
const admin = (sql: string) => as("authenticated", ADMIN, sql);

const LEAD = `insert into public.leads (type, name, email, message) values ('project', 'x', 'x@x.hu', 'x') returning id`;

test("every table has Row Level Security", async () => {
  const { rows } = await db.query("select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'");
  expect(rows).toHaveLength(7);
  expect(rows.filter((r) => !(r as { relrowsecurity: boolean }).relrowsecurity)).toEqual([]);
});

test.each([
  "select * from public.leads",
  LEAD,
  "update public.leads set status = 'won'",
  "delete from public.leads",
  "select * from public.lead_notes",
  `insert into public.lead_notes (lead_id, body) values ('${ADMIN}', 'x')`,
  "delete from public.lead_notes",
  "select * from public.rate_limits",
  "select public.allow_attempt('x', 1, 60)",
  "select private.is_admin()",
  "select chat from public.leads",
  "select * from public.ai_spending",
  "select public.reserve_ai_spending(1, 100)",
  "select public.return_ai_spending(current_date, 1)",
  "insert into public.faqs (question_en, answer_en) values ('x', 'x')",
  "update public.team_members set name = 'x'",
  "delete from public.projects",
])("a logged-out visitor is refused: %s", async (sql) => {
  await expect(visitor(sql)).rejects.toThrow(/permission denied/);
});

test("a signed-in person without the admin role sees and changes nothing", async () => {
  expect(await nonAdmin("select * from public.leads")).toEqual([]);
  expect(await nonAdmin("select * from public.lead_notes")).toEqual([]);
  expect(await nonAdmin("update public.leads set status = 'won' returning id")).toEqual([]);
  expect(await nonAdmin("delete from public.leads returning id")).toEqual([]);
  expect(await nonAdmin("update public.faqs set answer_en = 'x' where not published returning id")).toEqual([]);
  expect(await nonAdmin("delete from public.team_members returning id")).toEqual([]);
  await expect(nonAdmin(LEAD)).rejects.toThrow(/permission denied/);
  await expect(nonAdmin(`insert into public.lead_notes (lead_id, body) values ('${ADMIN}', 'x')`)).rejects.toThrow(/row-level security/);
  await expect(nonAdmin("select public.allow_attempt('x', 1, 60)")).rejects.toThrow(/permission denied/);
  await expect(nonAdmin("select * from public.ai_spending")).rejects.toThrow(/permission denied/);
  await expect(nonAdmin("select public.return_ai_spending(current_date, 1)")).rejects.toThrow(/permission denied/);
  await expect(nonAdmin("select * from auth.users")).rejects.toThrow(/permission denied/);
});

test.each(["faqs", "team_members", "projects"])("visitors see only published %s", async (table) => {
  expect(await visitor(`select * from public.${table}`)).toHaveLength(1);
  expect(await nonAdmin(`select * from public.${table}`)).toHaveLength(1);
  expect(await admin(`select * from public.${table}`)).toHaveLength(2);
});

test("an admin reads, updates the status, writes notes and deletes", async () => {
  expect(await admin("select * from public.leads")).toHaveLength(1);
  expect(await admin("update public.leads set status = 'quoted' returning id")).toHaveLength(1);
  expect(await admin(`insert into public.lead_notes (lead_id, body) values ('${ADMIN}', 'x') returning author_id`)).toEqual([{ author_id: ADMIN }]);
  expect(await admin("delete from public.leads returning id")).toHaveLength(1);
  await expect(admin("update public.leads set message = 'changed'")).rejects.toThrow(/permission denied/);
});

test("only an admin touches stored pictures", async () => {
  const add = "insert into storage.objects (bucket_id, name) values ('media', 'x.jpg')";
  for (const person of [visitor, nonAdmin]) {
    expect(await person("select * from storage.objects")).toEqual([]);
    expect(await person("delete from storage.objects returning id")).toEqual([]);
    await expect(person(add)).rejects.toThrow(/row-level security/);
  }
  await admin(add);
  expect(await admin("delete from storage.objects returning id")).toHaveLength(1);
  await expect(admin("insert into storage.objects (bucket_id, name) values ('other', 'x.jpg')")).rejects.toThrow(/row-level security/);
});

test("the server may save a lead", async () => {
  expect(await as("service_role", "", LEAD)).toHaveLength(1);
});

test("the attempt counter allows the limit, then refuses, then starts again", async () => {
  const tries: boolean[] = [];
  for (let i = 0; i < 4; i++) {
    tries.push((await db.query<{ ok: boolean }>("select public.allow_attempt('k', 3, 60) as ok")).rows[0].ok);
  }
  expect(tries).toEqual([true, true, true, false]);
  await db.exec("update public.rate_limits set resets_at = now() - interval '1 second'");
  expect((await db.query("select public.allow_attempt('k', 3, 60) as ok")).rows).toEqual([{ ok: true }]);
});

test("the AI cap is never passed, and unused money comes back", async () => {
  const run = async (sql: string) => (await as("service_role", "", sql)) as { month: Date | null }[];
  expect((await run("select public.reserve_ai_spending(101, 100) as month"))[0].month).toBeNull();
  expect((await run("select public.reserve_ai_spending(1, 0) as month"))[0].month).toBeNull();
  await expect(run("select public.reserve_ai_spending(-5, 100)")).rejects.toThrow(/negative/);
  const reserve = async (amount: number) => (await db.query<{ month: string | null }>(`select public.reserve_ai_spending(${amount}, 100)::text as month`)).rows[0].month;
  const month = await reserve(60);
  expect(month).toMatch(/^\d{4}-\d\d-01$/);
  expect(await reserve(60)).toBeNull();
  await db.exec(`select public.return_ai_spending('${month}', 40)`);
  expect(await reserve(60)).toBe(month);
  expect(await reserve(21)).toBeNull();
  expect((await db.query("select spent::int as spent from public.ai_spending")).rows).toEqual([{ spent: 80 }]);
});

test("deleting a lead deletes its notes", async () => {
  await db.exec("delete from public.leads");
  expect((await db.query("select * from public.lead_notes")).rows).toEqual([]);
});
