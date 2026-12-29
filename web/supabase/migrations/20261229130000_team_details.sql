-- Replace placeholder team entries or insert real founder and studio specialty entries.
-- Idempotent: skips any name that already exists in public.team_members.
insert into public.team_members (name, role_en, role_hu, quote_en, quote_hu, position, published)
select t.name, t.role_en, t.role_hu, t.quote_en, t.quote_hu, t.position, true
from (values
  (
    'Kirtan Ramwani',
    'CEO & Founder · Computer Science Graduate · AI Automation Architect',
    'Ügyvezető és alapító · Informatikus diplomás · AI-automatizálási tervező',
    '“We started Zen Automation because great teams shouldn’t lose their evenings to repetitive admin. As computer science graduates, we build reliable AI agents that quietly handle the busywork inside the tools you already use.”',
    '„Azért indítottuk a Zen Automationt, mert a jó csapatok estéit nem viheti el az ismétlődő adminisztráció. Informatikus diplomásként olyan megbízható AI-ügynököket építünk, amelyek csendben elvégzik a rutinmunkát a már használt eszközeiben.”',
    1
  ),
  (
    'Umer Shehzad',
    'Co-Founder · Computer Science Graduate · AI & Workflow Automation Specialist',
    'Társalapító · Informatikus diplomás · AI- és munkafolyamat-automatizálási szakértő',
    '“Good automation feels calm—fast replies, clean integrations and clear human handoffs so nothing ever slips through the cracks.”',
    '„A jó automatizálás nyugodt működést ad: gyors válaszokat, tiszta integrációkat és világos emberi átadást, így semmi sem csúszik el.”',
    2
  ),
  (
    'Workflow & API Engineering',
    'Computer Science & Systems · CRM, Calendar, Invoicing & Webhook Integrations',
    'Informatika és rendszerek · CRM-, naptár-, számlázó- és webhook-integrációk',
    null,
    null,
    3
  ),
  (
    'Conversational AI & Voice',
    'AI Solutions Design · Bilingual EN/HU Chatbots, Guardrails & Voice Agents',
    'AI-megoldástervezés · Kétnyelvű EN/HU chatbotok, korlátok és hangasszisztensek',
    null,
    null,
    4
  ),
  (
    'Client Onboarding & Care',
    'Implementation & Support · Free Automation Checks, Testing & Ongoing Monitoring',
    'Megvalósítás és gondozás · Ingyenes felmérés, tesztelés és folyamatos felügyelet',
    null,
    null,
    5
  )
) as t (name, role_en, role_hu, quote_en, quote_hu, position)
where not exists (
  select 1 from public.team_members m where m.name = t.name
);
