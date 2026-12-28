import type { HomeContent } from "./home";
import type { Text } from "./site";

// The Services page. Names and pictures of the ten jobs come from the home page.
// NATIVE REVIEW NEEDED: every Hungarian text.

export const SERVICE_KEYS = ["leads", "booking", "crm", "support", "reviews", "email", "documents", "reporting", "voice", "custom"] as const;
export type ServiceKey = Exclude<keyof HomeContent["services"], "title" | "text">;

export const servicesPage = {
  headline: { en: "Ten jobs we can take over.", hu: "Tíz munka, amelyet átvehetünk." },
  text: {
    en: "If one of these does not fit your business, we will tell you, and we will not try to sell it to you.",
    hu: "Ha valamelyik nem illik a vállalkozásához, elmondjuk, és nem próbáljuk eladni.",
  },
  description: {
    en: "What starts each of our ten automations, what it does for you and what you always approve yourself.",
    hu: "Mi indítja el a tíz automatizálásunkat, mit végeznek el, és mit hagy jóvá mindig Ön.",
  },
  list: { en: "Find your job", hu: "Keresse meg a feladatát" },
  sample: { en: "The small screens show sample data.", hu: "A kis képernyők mintaadatokat mutatnak." },
  starts: { en: "What starts it", hu: "Mi indítja el" },
  does: { en: "What it does", hu: "Mit végez el" },
  approves: { en: "What you approve", hu: "Mit hagy jóvá Ön" },
  tools: { en: "Can connect to", hu: "Ezekkel köthető össze" },
} satisfies Record<string, Text>;

export interface ServiceDetails {
  starts: Text;
  does: Text;
  approves: Text;
  /** A text is used where there is no brand name. */
  tools: (string | Text)[];
}

export const serviceDetails: Record<ServiceKey, ServiceDetails> = {
  leads: {
    starts: { en: "A form, an email or a WhatsApp message comes in.", hu: "Űrlap, e-mail vagy WhatsApp-üzenet érkezik." },
    does: { en: "Records it, sends a first reply and follows up if it goes quiet.", hu: "Rögzíti, elküldi az első választ, és utánkövet, ha csend van." },
    approves: { en: "Quotes, and anything outside the usual answers.", hu: "Az ajánlatokat és mindent, ami eltér a szokásos válaszoktól." },
    tools: ["Gmail", "WhatsApp", "HubSpot", "Google Sheets"],
  },
  booking: {
    starts: { en: "A customer asks for a time.", hu: "Egy ügyfél időpontot kér." },
    does: { en: "Offers free times from your calendar, books one and sends the reminder.", hu: "Szabad időpontokat ajánl a naptárából, lefoglalja a választottat, és emlékeztetőt küld." },
    approves: { en: "Your opening hours and rules, and any exception to them.", hu: "A nyitvatartást, a szabályokat és minden kivételt." },
    tools: [{ en: "Google Calendar", hu: "Google Naptár" }, "Gmail", "WhatsApp"],
  },
  crm: {
    starts: { en: "A lead arrives or a deal changes.", hu: "Új érdeklődő érkezik, vagy változik egy ügylet." },
    does: { en: "Updates the record, sets the next step and reminds the right person.", hu: "Frissíti az adatlapot, beállítja a következő lépést, és szól az illetékesnek." },
    approves: { en: "Price changes, and closing a deal.", hu: "Az árváltozásokat és az ügylet lezárását." },
    tools: ["HubSpot", "Notion", "Google Sheets", "Gmail"],
  },
  support: {
    starts: { en: "A visitor asks something on your site or on WhatsApp.", hu: "Egy látogató kérdez a weboldalán vagy WhatsAppon." },
    does: { en: "Answers from your own information and hands over when it is not sure.", hu: "Az Ön saját adatai alapján válaszol, és átadja az ügyet, ha bizonytalan." },
    approves: { en: "What it may answer from, and every case it hands over.", hu: "Azt, hogy miből válaszolhat, és minden átadott ügyet." },
    tools: ["WhatsApp", "Shopify", "WooCommerce", "Gmail"],
  },
  reviews: {
    starts: { en: "A job is finished or an order is delivered.", hu: "Elkészül egy munka, vagy megérkezik egy rendelés." },
    does: { en: "Asks for a review once and tells you when a new one appears.", hu: "Egyszer kér értékelést, és szól, ha új jelenik meg." },
    approves: { en: "Every public reply, before it goes out.", hu: "Minden nyilvános választ, mielőtt megjelenik." },
    tools: ["Gmail", "WhatsApp", "HubSpot"],
  },
  email: {
    starts: { en: "A new email lands in the inbox.", hu: "Új e-mail érkezik a postafiókba." },
    does: { en: "Sorts it, drafts the reply and files what belongs elsewhere.", hu: "Besorolja, megírja a válasz vázlatát, és a helyére teszi, ami máshová tartozik." },
    approves: { en: "The drafts, until you let a type of reply go out by itself.", hu: "A vázlatokat, amíg egy választípust önállóan ki nem enged." },
    tools: ["Gmail", { en: "Google Calendar", hu: "Google Naptár" }, "Notion"],
  },
  documents: {
    starts: { en: "A PDF or a scanned invoice arrives.", hu: "PDF vagy beszkennelt számla érkezik." },
    does: { en: "Reads it, checks the key figures and enters them in the right place.", hu: "Beolvassa, ellenőrzi a fő adatokat, és a megfelelő helyre írja őket." },
    approves: { en: "Figures that do not match, and every payment.", hu: "A nem egyező összegeket és minden fizetést." },
    tools: ["Számlázz.hu", "Billingo", "Gmail", "Google Sheets"],
  },
  reporting: {
    starts: { en: "The day you choose, for example Monday morning.", hu: "Az Ön által választott nap, például hétfő reggel." },
    does: { en: "Collects the numbers from your tools and writes a short explanation.", hu: "Összegyűjti a számokat az eszközeiből, és rövid magyarázatot ír hozzájuk." },
    approves: { en: "Which numbers count, and who receives the report.", hu: "Azt, hogy mely számok fontosak, és ki kapja meg a riportot." },
    tools: ["Google Sheets", "Stripe", "Shopify", "HubSpot"],
  },
  voice: {
    starts: { en: "The phone rings.", hu: "Megcsörren a telefon." },
    does: { en: "Says it is an AI, takes the details and books a time.", hu: "Jelzi, hogy AI, felveszi az adatokat, és időpontot foglal." },
    approves: { en: "When a call goes to a person, and what it may promise.", hu: "Azt, hogy mikor kapcsoljon embert, és mit ígérhet." },
    tools: [{ en: "Your phone number", hu: "A telefonszáma" }, { en: "Google Calendar", hu: "Google Naptár" }, "HubSpot"],
  },
  custom: {
    starts: { en: "A repeated job that no ready-made tool covers.", hu: "Ismétlődő feladat, amelyre nincs kész eszköz." },
    does: { en: "One clear task from start to finish, as defined in the free check.", hu: "Egy világos feladatot az elejétől a végéig, ahogy az ingyenes felmérésen rögzítjük." },
    approves: { en: "The scope and the fixed price, before anything is built.", hu: "A feladat leírását és a fix árat, mielőtt bármit építenénk." },
    tools: [{ en: "The tools we agree on in the check", hu: "A felmérésen egyeztetett eszközök" }],
  },
};
