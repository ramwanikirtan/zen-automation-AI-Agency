-- Hungarian text for the first five questions. NATIVE REVIEW NEEDED.
-- Only fills in what is still empty, so nothing written in the dashboard is replaced.
update public.faqs as f set question_hu = t.question_hu, answer_hu = t.answer_hu
from (values
  ('What does it cost?', 'Mennyibe kerül?',
    'Az ingyenes felmérés után írásban fix árat kap. Ha az automatizálás Önnek nem érné meg, azt is megmondjuk.'),
  ('Do we have to change our tools?', 'Le kell cserélnünk az eszközeinket?',
    'Általában nem. A meglévő naptárához, postafiókjához, CRM-jéhez és számlázójához csatlakozunk, és időben szólunk, ha valami nem köthető össze.'),
  ('What happens when the AI is unsure?', 'Mi történik, ha az AI bizonytalan?',
    'Megáll, és megkérdezi Önt. Közösen döntjük el, mely feladatokat fejezheti be egyedül, és melyekhez kell mindig ember.'),
  ('How long does a first project take?', 'Mennyi ideig tart egy első projekt?',
    'A feladattól és az érintett eszközöktől függ. Az írásos tervben már szerepel a határidő, mielőtt bármire igent mondana.'),
  ('Where is our data kept?', 'Hol tároljuk az adatokat?',
    'A tervben felsorolunk minden szolgáltatást, amely az adataihoz hozzáférne, így még az építés előtt jóváhagyhatja.')
) as t (question_en, question_hu, answer_hu)
where f.question_en = t.question_en and f.question_hu = '' and f.answer_hu = '';
