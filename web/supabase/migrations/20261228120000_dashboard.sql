-- What the dashboard needs: search, exact email lookup, pictures and the first content.

alter table public.leads
  add column search text generated always as
    (lower(name || ' ' || email || ' ' || coalesce(company, '') || ' ' || message)) stored,
  add column email_key text generated always as (lower(email)) stored;
drop index public.leads_email_idx;
create index leads_email_key_idx on public.leads (email_key);

-- Pictures are stored as a path inside the "media" bucket, not as a full address.
alter table public.team_members rename column photo_url to image_path;
alter table public.projects rename column image_url to image_path;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('media', 'media', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']);
create policy "Admins read media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins add media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));

-- The approved design's content. Hungarian text: NATIVE REVIEW NEEDED.
insert into public.team_members (name, role_en, role_hu, quote_en, quote_hu, position, published) values
  ('Founder name', 'Founder', 'Alapító',
   '“I started Zen because good teams lose their evenings to admin.”',
   '„Azért indítottam a Zent, mert a jó csapatok estéit elviszi az adminisztráció.”', 1, true),
  ('CEO name', 'CEO', 'Ügyvezető', null, null, 2, true),
  ('Team member', 'Automation engineer', 'Automatizálási mérnök', null, null, 3, true),
  ('Team member', 'AI solutions designer', 'AI-megoldástervező', null, null, 4, true),
  ('Team member', 'Client success', 'Ügyfélkapcsolat', null, null, 5, true);

insert into public.faqs (question_en, answer_en, position, published) values
  ('What does it cost?', 'You get a fixed price in writing after the free check. If automation would not pay off for you, we say so.', 1, true),
  ('Do we have to change our tools?', 'Usually not. We connect to the calendar, inbox, CRM and invoicing you already have, and tell you early if something can’t be connected.', 2, true),
  ('What happens when the AI is unsure?', 'It stops and asks you. Together we decide which jobs it may finish alone and which always need a person.', 3, true),
  ('How long does a first project take?', 'It depends on the job and the tools involved. Your written plan has a date in it before you agree to anything.', 4, true),
  ('Where is our data kept?', 'We list every service that would touch your data in the plan, so you can approve it before we build.', 5, true);
