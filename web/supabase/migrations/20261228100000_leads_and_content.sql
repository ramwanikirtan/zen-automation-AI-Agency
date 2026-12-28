-- Leads, notes and the content that is edited in the dashboard.
-- Every table has Row Level Security, and every grant is written out, because new
-- Supabase projects differ in what they allow by default.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- True for signed-in people whose account the server marked as admin. It reads the
-- account itself, not the login token, so removing the role works at once.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = auth.uid() and raw_app_meta_data ->> 'role' = 'admin'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create type public.lead_type as enum ('project', 'question');
create type public.lead_status as enum ('new', 'contacted', 'quoted', 'won', 'lost');
create type public.email_status as enum ('pending', 'sent', 'failed');

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  type public.lead_type not null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  company text check (char_length(company) <= 160),
  message text not null check (char_length(message) between 1 and 5000),
  status public.lead_status not null default 'new',
  language text not null default 'en' check (language in ('en', 'hu')),
  notification_email public.email_status not null default 'pending',
  confirmation_email public.email_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_email_idx on public.leads (lower(email));

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid default auth.uid() references auth.users (id) on delete set null,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_id_idx on public.lead_notes (lead_id, created_at);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_en text not null,
  role_hu text not null default '',
  quote_en text,
  quote_hu text,
  photo_url text,
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_hu text not null default '',
  summary_en text not null default '',
  summary_hu text not null default '',
  client text,
  url text,
  image_url text,
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question_en text not null,
  question_hu text not null default '',
  answer_en text not null,
  answer_hu text not null default '',
  position integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Counts form attempts. The key is a salted hash, never a readable address.
create table public.rate_limits (
  key text primary key,
  attempts integer not null default 1,
  resets_at timestamptz not null
);

alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.team_members enable row level security;
alter table public.projects enable row level security;
alter table public.faqs enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.leads, public.lead_notes, public.team_members, public.projects, public.faqs, public.rate_limits
  from anon, authenticated;
grant select, insert, update, delete
  on public.leads, public.lead_notes, public.team_members, public.projects, public.faqs, public.rate_limits
  to service_role;

-- Leads: visitors get nothing. Admins may read and delete, and change only the status.
grant select, delete on public.leads to authenticated;
grant update (status) on public.leads to authenticated;
create policy "Admins read leads" on public.leads for select to authenticated using ((select private.is_admin()));
create policy "Admins change leads" on public.leads for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete leads" on public.leads for delete to authenticated using ((select private.is_admin()));

grant select, delete on public.lead_notes to authenticated;
grant insert (lead_id, body) on public.lead_notes to authenticated;
create policy "Admins read notes" on public.lead_notes for select to authenticated using ((select private.is_admin()));
create policy "Admins write notes" on public.lead_notes for insert to authenticated with check ((select private.is_admin()));
create policy "Admins delete notes" on public.lead_notes for delete to authenticated using ((select private.is_admin()));

-- Website content: everyone reads what is published, admins edit everything.
grant select on public.team_members, public.projects, public.faqs to anon;
grant select, insert, update, delete on public.team_members, public.projects, public.faqs to authenticated;
create policy "Published team is public" on public.team_members for select to anon, authenticated using (published);
create policy "Admins manage team" on public.team_members for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Published projects are public" on public.projects for select to anon, authenticated using (published);
create policy "Admins manage projects" on public.projects for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Published questions are public" on public.faqs for select to anon, authenticated using (published);
create policy "Admins manage questions" on public.faqs for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Records one attempt and says whether it is still allowed. Only the server may call it.
create function public.allow_attempt(p_key text, p_limit integer, p_seconds integer) returns boolean
language plpgsql set search_path = ''
as $$
declare
  used integer;
begin
  delete from public.rate_limits where resets_at <= now();
  insert into public.rate_limits as r (key, resets_at)
    values (p_key, now() + make_interval(secs => p_seconds))
    on conflict (key) do update set attempts = r.attempts + 1
    returning attempts into used;
  return used <= p_limit;
end;
$$;
revoke all on function public.allow_attempt(text, integer, integer) from public, anon, authenticated;
grant execute on function public.allow_attempt(text, integer, integer) to service_role;
