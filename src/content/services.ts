import type { Text } from '../lib/i18n';

// The ten services, in this order. Do not add others.
// Hungarian names and sentences: NATIVE REVIEW NEEDED.

export interface Service {
  /** Used in links, and picks the graphic in lib/service-graphics.ts. */
  id: string;
  name: Text;
  sentence: Text;
  /** Three points for the Services page. */
  starts: Text;
  does: Text;
  approves: Text;
  /** Names of tools it can be connected to. A text is used where there is no brand name. */
  tools: (string | Text)[];
}

export const servicesPage = {
  title: { en: 'Services', hu: 'Szolgáltatások' },
  headline: { en: 'Ten jobs we can take over.', hu: 'Tíz munka, amelyet átvehetünk.' },
  text: {
    en: 'If one of these does not fit your business, we will tell you, and we will not try to sell it to you.',
    hu: 'Ha valamelyik nem illik a vállalkozásához, elmondjuk, és nem próbáljuk eladni.',
  },
  starts: { en: 'What starts it', hu: 'Mi indítja el' },
  does: { en: 'What it does', hu: 'Mit végez el' },
  approves: { en: 'What you approve', hu: 'Mit hagy jóvá Ön' },
  tools: { en: 'Can connect to', hu: 'Ezekkel köthető össze' },
  ask: { en: 'Ask about this', hu: 'Erről kérdeznék' },
} satisfies Record<string, Text>;

export const calculator = {
  headline: { en: 'What this work costs you in a year', hu: 'Ennyibe kerül Önnek ez a munka egy évben' },
  text: {
    en: 'Count the hours your team spends on repeated work. This is the cost of that work today, not a promise of savings.',
    hu: 'Számolja össze, hány órát tölt a csapata ismétlődő munkával. Ez a munka mai költsége, nem megtakarítási ígéret.',
  },
  people: { en: 'People doing it', hu: 'Hányan végzik' },
  hours: { en: 'Hours a week, per person', hu: 'Heti óraszám fejenként' },
  rate: { en: 'Cost of one hour (€)', hu: 'Egy óra költsége (Ft)' },
  result: { en: 'Cost per year', hu: 'Éves költség' },
  formula: { en: 'people × hours × 48 weeks × hourly cost', hu: 'létszám × heti óra × 48 hét × egy óra költsége' },
  empty: { en: 'Fill in the three numbers.', hu: 'Töltse ki a három számot.' },
  error: { en: 'Please enter a number above zero.', hu: 'Kérjük, nullánál nagyobb számot adjon meg.' },
  errorHours: { en: 'A week has 168 hours. Please enter a smaller number.', hu: 'Egy hét 168 órából áll. Kérjük, kisebb számot adjon meg.' },
} satisfies Record<string, Text>;

export const services: Service[] = [
  {
    id: 'lead-capture',
    name: { en: 'AI Lead Capture & Follow-up Automation', hu: 'AI-alapú érdeklődőkezelés és utánkövetés' },
    sentence: {
      en: 'Every enquiry is recorded, answered and followed up until it closes.',
      hu: 'Minden megkeresést rögzítünk, megválaszolunk és a lezárásig utánkövetünk.',
    },
    starts: { en: 'A form, an email or a WhatsApp message comes in.', hu: 'Űrlap, e-mail vagy WhatsApp-üzenet érkezik.' },
    does: { en: 'Records it, sends a first reply and follows up if it goes quiet.', hu: 'Rögzíti, elküldi az első választ, és utánkövet, ha csend van.' },
    approves: { en: 'Quotes, and anything outside the usual answers.', hu: 'Az ajánlatokat és mindent, ami eltér a szokásos válaszoktól.' },
    tools: ['Gmail', 'WhatsApp', 'HubSpot', 'Google Sheets'],
  },
  {
    id: 'booking',
    name: { en: 'AI Appointment Booking & Scheduling', hu: 'AI-alapú időpontfoglalás és naptárkezelés' },
    sentence: {
      en: 'Customers pick a time, and confirmations and reminders go out by themselves.',
      hu: 'Az ügyfél időpontot választ, a visszaigazolás és az emlékeztető magától kimegy.',
    },
    starts: { en: 'A customer asks for a time.', hu: 'Egy ügyfél időpontot kér.' },
    does: { en: 'Offers free times from your calendar, books one and sends the reminder.', hu: 'Szabad időpontokat ajánl a naptárából, lefoglalja a választottat, és emlékeztetőt küld.' },
    approves: { en: 'Your opening hours and rules, and any exception to them.', hu: 'A nyitvatartást, a szabályokat és minden kivételt.' },
    tools: ['Google Calendar', 'Gmail', 'WhatsApp'],
  },
  {
    id: 'crm',
    name: { en: 'CRM & Sales Pipeline Automation', hu: 'CRM és értékesítési folyamatok automatizálása' },
    sentence: {
      en: 'Every lead sits in one place, with the next step always visible.',
      hu: 'Minden érdeklődő egy helyen van, és mindig látszik a következő lépés.',
    },
    starts: { en: 'A lead arrives or a deal changes.', hu: 'Új érdeklődő érkezik, vagy változik egy ügylet.' },
    does: { en: 'Updates the record, sets the next step and reminds the right person.', hu: 'Frissíti az adatlapot, beállítja a következő lépést, és szól az illetékesnek.' },
    approves: { en: 'Price changes, and closing a deal.', hu: 'Az árváltozásokat és az ügylet lezárását.' },
    tools: ['HubSpot', 'Notion', 'Google Sheets', 'Gmail'],
  },
  {
    id: 'support',
    name: { en: 'AI Customer Support & Website Chatbots', hu: 'AI-ügyfélszolgálat és weboldali chatbotok' },
    sentence: {
      en: 'Answers common questions at any hour and passes the rest to you.',
      hu: 'A gyakori kérdésekre bármikor válaszol, a többit továbbadja Önnek.',
    },
    starts: { en: 'A visitor asks something on your site or on WhatsApp.', hu: 'Egy látogató kérdez a weboldalán vagy WhatsAppon.' },
    does: { en: 'Answers from your own information and hands over when it is not sure.', hu: 'Az Ön saját adatai alapján válaszol, és átadja az ügyet, ha bizonytalan.' },
    approves: { en: 'What it may answer from, and every case it hands over.', hu: 'Azt, hogy miből válaszolhat, és minden átadott ügyet.' },
    tools: ['WhatsApp', 'Shopify', 'WooCommerce', 'Gmail'],
  },
  {
    id: 'reviews',
    name: { en: 'AI Review & Reputation Management', hu: 'AI-alapú értékelés- és hírnévkezelés' },
    sentence: {
      en: 'Asks customers for a review at the right moment and alerts you to new ones.',
      hu: 'A megfelelő pillanatban kér értékelést, és szól, ha új érkezik.',
    },
    starts: { en: 'A job is finished or an order is delivered.', hu: 'Elkészül egy munka, vagy megérkezik egy rendelés.' },
    does: { en: 'Asks for a review once and tells you when a new one appears.', hu: 'Egyszer kér értékelést, és szól, ha új jelenik meg.' },
    approves: { en: 'Every public reply, before it goes out.', hu: 'Minden nyilvános választ, mielőtt megjelenik.' },
    tools: ['Gmail', 'WhatsApp', 'HubSpot'],
  },
  {
    id: 'email-admin',
    name: { en: 'AI Email & Administrative Automation', hu: 'E-mailek és adminisztráció AI-automatizálása' },
    sentence: {
      en: 'Sorts the inbox, drafts replies and clears routine admin.',
      hu: 'Rendezi a postafiókot, válaszokat fogalmaz, és elvégzi a rutinadminisztrációt.',
    },
    starts: { en: 'A new email lands in the inbox.', hu: 'Új e-mail érkezik a postafiókba.' },
    does: { en: 'Sorts it, drafts the reply and files what belongs elsewhere.', hu: 'Besorolja, megírja a válasz vázlatát, és a helyére teszi, ami máshová tartozik.' },
    approves: { en: 'The drafts, until you let a type of reply go out by itself.', hu: 'A vázlatokat, amíg egy választípust önállóan ki nem enged.' },
    tools: ['Gmail', 'Google Calendar', 'Notion'],
  },
  {
    id: 'documents',
    name: { en: 'AI Document & Invoice Processing', hu: 'AI-alapú dokumentum- és számlafeldolgozás' },
    sentence: {
      en: 'Reads PDFs and invoices and puts the data where it belongs.',
      hu: 'Beolvassa a PDF-eket és a számlákat, az adatokat pedig a helyükre teszi.',
    },
    starts: { en: 'A PDF or a scanned invoice arrives.', hu: 'PDF vagy beszkennelt számla érkezik.' },
    does: { en: 'Reads it, checks the key figures and enters them in the right place.', hu: 'Beolvassa, ellenőrzi a fő adatokat, és a megfelelő helyre írja őket.' },
    approves: { en: 'Figures that do not match, and every payment.', hu: 'A nem egyező összegeket és minden fizetést.' },
    tools: ['Számlázz.hu', 'Billingo', 'Gmail', 'Google Sheets'],
  },
  {
    id: 'reporting',
    name: { en: 'AI Business Intelligence & Automated Reporting', hu: 'AI-alapú üzleti elemzés és automatikus riportok' },
    sentence: {
      en: 'Your key numbers, collected and explained every week.',
      hu: 'A legfontosabb számai minden héten összegyűjtve és elmagyarázva.',
    },
    starts: { en: 'The day you choose, for example Monday morning.', hu: 'Az Ön által választott nap, például hétfő reggel.' },
    does: { en: 'Collects the numbers from your tools and writes a short explanation.', hu: 'Összegyűjti a számokat az eszközeiből, és rövid magyarázatot ír hozzájuk.' },
    approves: { en: 'Which numbers count, and who receives the report.', hu: 'Azt, hogy mely számok fontosak, és ki kapja meg a riportot.' },
    tools: ['Google Sheets', 'Stripe', 'Shopify', 'HubSpot'],
  },
  {
    id: 'voice',
    name: { en: 'AI Voice Agents & Virtual Receptionists', hu: 'AI-hangasszisztensek és virtuális recepciósok' },
    sentence: {
      en: 'Answers calls, takes details and books appointments.',
      hu: 'Fogadja a hívásokat, felveszi az adatokat, és időpontot foglal.',
    },
    starts: { en: 'The phone rings.', hu: 'Megcsörren a telefon.' },
    does: { en: 'Says it is an AI, takes the details and books a time.', hu: 'Jelzi, hogy AI, felveszi az adatokat, és időpontot foglal.' },
    approves: { en: 'When a call goes to a person, and what it may promise.', hu: 'Azt, hogy mikor kapcsoljon embert, és mit ígérhet.' },
    tools: [{ en: 'Your phone number', hu: 'A telefonszáma' }, 'Google Calendar', 'HubSpot'],
  },
  {
    id: 'custom',
    name: { en: 'Custom AI Solutions & Business Automation Systems', hu: 'Egyedi AI-megoldások és üzleti automatizálási rendszerek' },
    sentence: {
      en: 'For the job that does not fit a package, scoped in the free check.',
      hu: 'Arra a feladatra, amely nem fér bele egy csomagba. Az ingyenes felmérésen pontosítjuk.',
    },
    starts: { en: 'A repeated job that no ready-made tool covers.', hu: 'Ismétlődő feladat, amelyre nincs kész eszköz.' },
    does: { en: 'One clear task from start to finish, as defined in the free check.', hu: 'Egy világos feladatot az elejétől a végéig, ahogy az ingyenes felmérésen rögzítjük.' },
    approves: { en: 'The scope and the fixed price, before anything is built.', hu: 'A feladat leírását és a fix árat, mielőtt bármit építenénk.' },
    tools: [{ en: 'The tools we agree on in the check', hu: 'A felmérésen egyeztetett eszközök' }],
  },
];
