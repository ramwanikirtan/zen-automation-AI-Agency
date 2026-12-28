-- The AI chat. Chats are not stored, except one that a visitor agrees to send with their details.

alter table public.leads add column chat jsonb check (jsonb_typeof(chat) = 'array' and char_length(chat::text) < 100000);

-- What the AI has cost per month, in millionths of a dollar. Nothing about visitors is in here.
create table public.ai_spending (
  month date primary key,
  spent bigint not null default 0 check (spent >= 0)
);
alter table public.ai_spending enable row level security;
revoke all on public.ai_spending from anon, authenticated;
grant select, insert, update on public.ai_spending to service_role;

-- Sets aside the most one answer can cost, before it is asked for. Returns the month, or
-- nothing when the cap would be passed. The row lock makes this safe for visitors at the same moment.
create function public.reserve_ai_spending(p_amount bigint, p_cap bigint) returns date
language plpgsql set search_path = ''
as $$
declare
  this_month date := date_trunc('month', now() at time zone 'UTC')::date;
  reserved date;
begin
  if p_amount < 0 then raise exception 'negative amount'; end if;
  insert into public.ai_spending (month) values (this_month) on conflict do nothing;
  update public.ai_spending set spent = spent + p_amount
    where month = this_month and spent + p_amount <= p_cap
    returning month into reserved;
  return reserved;
end;
$$;

-- Gives back what was set aside but not used.
create function public.return_ai_spending(p_month date, p_amount bigint) returns void
language sql set search_path = ''
as $$
  update public.ai_spending set spent = greatest(spent - p_amount, 0) where month = p_month and p_amount > 0;
$$;

revoke all on function public.reserve_ai_spending(bigint, bigint), public.return_ai_spending(date, bigint)
  from public, anon, authenticated;
grant execute on function public.reserve_ai_spending(bigint, bigint), public.return_ai_spending(date, bigint) to service_role;
