-- Six additional common AI automation agency questions in English and Hungarian.
-- Inserts only when a question with the same English title is not already present.
insert into public.faqs (question_en, question_hu, answer_en, answer_hu, position, published)
select t.question_en, t.question_hu, t.answer_en, t.answer_hu, t.position, true
from (values
  (
    'What does an AI automation agency actually build?',
    'Mit épít valójában egy AI-automatizálási ügynökség?',
    'We build practical workflows and AI agents for recurring work—lead replies, booking, CRM updates, support, reviews, email sorting, invoices, reporting and custom jobs—so your team spends less time on routine admin.',
    'Gyakorlatias munkafolyamatokat és AI-ügynököket építünk az ismétlődő feladatokra – érdeklődők megválaszolása, időpontfoglalás, CRM-frissítés, ügyfélszolgálat, értékelések, e-mailek, számlák, riportok és egyedi folyamatok –, hogy a csapata kevesebb időt töltsön adminisztrációval.',
    6
  ),
  (
    'Do we need technical staff to run it?',
    'Kell műszaki csapat a működtetéshez?',
    'No. We set everything up, test it with you and leave simple controls in plain language. When your process or tools change, we adjust it with you.',
    'Nem. Mindent beállítunk, együtt leteszteljük, és egyszerű, érthető kezelést adunk át. Ha változnak a folyamatai vagy az eszközei, együtt módosítjuk.',
    7
  ),
  (
    'Will the AI sound robotic or make mistakes with customers?',
    'Nem lesz robotikus az AI, és nem hibázik az ügyfelekkel?',
    'You approve the tone, rules and facts it may answer from before anything goes live. Quotes, complaints and unusual requests always stop for a person.',
    'Élesítés előtt Ön hagyja jóvá a hangnemet, a szabályokat és azokat az adatokat, amelyekből válaszolhat. Az ajánlatok, panaszok és kivételek mindig megállnak egy embernél.',
    8
  ),
  (
    'Can we start with just one small automation?',
    'Elkezdhetjük egyetlen kis automatizálással is?',
    'Yes. Most teams start with one recurring task that costs hours every week, verify that it works smoothly and expand only where it clearly pays off.',
    'Igen. A legtöbb csapat egyetlen visszatérő, időrabló feladattal kezd, meggyőződik róla, hogy jól működik, és csak ott bővít, ahol valóban megéri.',
    9
  ),
  (
    'Can the automations work in both English and Hungarian?',
    'Tudnak az automatizálások angolul és magyarul is működni?',
    'Yes. Replies, chat assistants, reminders and follow-ups can run in English, Hungarian or both, matching the language each customer uses.',
    'Igen. A válaszok, chatasszisztensek, emlékeztetők és utánkövetések angolul, magyarul vagy mindkét nyelven is működhetnek, az ügyfél nyelvéhez igazodva.',
    10
  ),
  (
    'Are there long-term contracts or lock-ins?',
    'Vannak hosszú távú szerződések vagy kötöttségek?',
    'No. Every project has a written scope and a fixed price before we begin, and your accounts, data and workflows stay yours.',
    'Nincsenek. Minden projekt írásos tervvel és fix árral indul, a fiókjai, az adatai és a folyamatai pedig Önnél maradnak.',
    11
  )
) as t (question_en, question_hu, answer_en, answer_hu, position)
where not exists (
  select 1 from public.faqs f where f.question_en = t.question_en
);
