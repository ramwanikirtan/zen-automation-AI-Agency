import { UNSURE } from "@/content/chat";
import type { HomeContent } from "@/content/home";
import { SERVICE_KEYS, serviceDetails } from "@/content/services";
import type { Language } from "@/content/site";
import { chatRequestSchema, MAX_QUESTIONS, type ChatMessage, type ChatResult } from "./schema";
import { isOurs, sign } from "./signature";

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u00e1\u00e0\u00e4]/g, "a")
    .replace(/[\u00e9\u00e8\u00eb]/g, "e")
    .replace(/[\u00ed\u00ec\u00ef]/g, "i")
    .replace(/[\u00f3\u00f6\u0151\u00f2]/g, "o")
    .replace(/[\u00fa\u00fc\u0171\u00f9]/g, "u")
    .replace(/[^a-z0-9.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const HU_MARKERS = [
  "szia", "udv", "mennyi", "kerul", "hogyan", "mukodik", "tudtok", "tudnak", "van", "kell",
  "szamlazz", "eszköz", "eszkoz", "kapcsolod", "automatizal", "idopont", "ugynokseg",
  "emberrel", "keresek", "adatok", "szerzodes", "angolul", "magyarul", "ajanlat", "irni",
  "segit", "miert", "mikor", "hol", "cserel", "kotelez", "kerdes", "szolgaltatas", "csapat", "alapito", "munkatars",
];

const EN_MARKERS = [
  "what", "how", "when", "where", "who", "why", "can", "could", "would", "does", "do",
  "is", "are", "we", "you", "your", "our", "cost", "price", "tools", "connect", "build",
  "hello", "hey", "hi", "human", "person", "talk", "speak", "data", "recipe", "weather", "team", "founder", "staff",
];

function detectLanguage(raw: string, fallback: Language): Language {
  if (/[\u0151\u0171\u00e1\u00e9\u00ed\u00f3\u00f6\u00fa\u00fc]/i.test(raw)) return "hu";
  const tokens = normalize(raw).split(" ");
  let hu = 0;
  let en = 0;
  for (const t of tokens) {
    if (HU_MARKERS.some((m) => t === m || (m.length >= 5 && t.startsWith(m)))) hu++;
    if (EN_MARKERS.includes(t)) en++;
  }
  if (hu > en) return "hu";
  if (en > hu) return "en";
  return fallback;
}

const hasPhrase = (q: string, phrases: string[]) => phrases.some((p) => q.includes(p));
const hasToken = (tokens: string[], words: string[]) =>
  words.some((w) => tokens.some((t) => t === w || (w.length >= 5 && t.startsWith(w))));

const SERVICE_KEYWORDS: Record<(typeof SERVICE_KEYS)[number], string[]> = {
  leads: ["lead", "leads", "enquiry", "enquiries", "follow up", "followup", "erdeklodo", "megkereses", "utankovet"],
  booking: ["book", "booking", "calendar", "appointment", "schedule", "scheduling", "slot", "foglal", "idopont", "naptar"],
  crm: ["crm", "pipeline", "deal", "sales", "ugylet", "ertekesit"],
  support: ["support", "chatbot", "website chat", "live chat", "ugyfelszolgalat", "weboldali chat"],
  reviews: ["review", "reviews", "reputation", "rating", "ertekeles", "hirnev", "velemeny"],
  email: ["email", "inbox", "draft", "newsletter", "mail", "level", "postafiok", "adminisztracio"],
  documents: ["document", "documents", "invoice", "invoices", "pdf", "scan", "szamla", "dokumentum"],
  reporting: ["report", "reporting", "analytics", "numbers", "weekly", "riport", "elemzes", "jelentes"],
  voice: ["voice", "receptionist", "phone call", "calls", "hangasszisztens", "recepcios", "hivas", "telefon"],
  custom: ["custom", "supplier", "bespoke", "egyedi", "beszallito"],
};

const TOOL_ALIASES: { match: string[]; canonical: { en: string; hu: string } }[] = [
  { match: ["szamlazz", "szamlazz.hu"], canonical: { en: "Számlázz.hu", hu: "Számlázz.hu" } },
  { match: ["billingo"], canonical: { en: "Billingo", hu: "Billingo" } },
  { match: ["gmail"], canonical: { en: "Gmail", hu: "Gmail" } },
  { match: ["whatsapp"], canonical: { en: "WhatsApp", hu: "WhatsApp" } },
  { match: ["hubspot"], canonical: { en: "HubSpot", hu: "HubSpot" } },
  { match: ["notion"], canonical: { en: "Notion", hu: "Notion" } },
  { match: ["shopify"], canonical: { en: "Shopify", hu: "Shopify" } },
  { match: ["woocommerce"], canonical: { en: "WooCommerce", hu: "WooCommerce" } },
  { match: ["google sheets", "sheets", "spreadsheet"], canonical: { en: "Google Sheets", hu: "Google Sheets" } },
  { match: ["google calendar", "naptar"], canonical: { en: "Google Calendar", hu: "Google Naptár" } },
  { match: ["stripe"], canonical: { en: "Stripe", hu: "Stripe" } },
];

export function matchAgencyAnswer(
  question: string,
  homeEn: HomeContent,
  homeHu: HomeContent,
  defaultLang: Language,
): { text: string; person: boolean } {
  const lang = detectLanguage(question, defaultLang);
  const home = lang === "hu" ? homeHu : homeEn;
  const q = normalize(question);
  const tokens = q.split(" ").filter(Boolean);
  const faqAt = (prefixEn: string) =>
    home.faq.items.find((_, idx) => homeEn.faq.items[idx]?.question.toLowerCase().includes(prefixEn))?.answer;

  // 1. Off-topic polite decline (no person handoff, per instructions.ts)
  const offTopic = [
    "recipe", "pizza", "pasta", "cook", "bake", "weather", "forecast", "football", "soccer",
    "movie", "song", "poem", "joke", "capital of", "president", "homework", "math", "python code",
    "recept", "idojaras", "foci", "film", "vicc", "vers", "hazi feladat", "mi a fovarosa",
  ];
  if (hasPhrase(q, offTopic)) {
    return {
      text:
        lang === "hu"
          ? "Ebben sajnos nem tudok segíteni, mert csak a Zen Automation szolgáltatásairól és az üzleti automatizálásról tudok válaszolni. Kérdezzen nyugodtan a szolgáltatásainkról, az eszközeinkről vagy a folyamatunkról."
          : "I can only help with questions about Zen Automation and how our AI agents could help your business. Feel free to ask about our services, supported tools, process or pricing.",
      person: false,
    };
  }

  // 2. Greetings / identity
  const greetings = ["hi", "hello", "hey", "good morning", "good evening", "who are you", "what is your name", "are you human", "are you a person", "are you ai", "szia", "sziasztok", "udv", "jo napot", "ki vagy", "mi a neved", "ember vagy"];
  if ((tokens.length <= 4 && hasPhrase(q, greetings)) || hasPhrase(q, ["who are you", "what is your name", "are you human", "are you a person", "ki vagy", "mi a neved", "ember vagy"])) {
    return {
      text:
        lang === "hu"
          ? "Jó napot! Zee vagyok, a Zen Automation AI-asszisztense. A szolgáltatásainkról, a csapatunkról, a támogatott eszközökről, az árazásról és a munkamódszerünkről tudok válaszolni."
          : "Hello! I am Zee, Zen Automation’s AI assistant. I can answer questions about our services, team, connected tools, process, pricing and data handling.",
      person: false,
    };
  }

  // 2b. Team / founders / staff details
  const asksTeam = [
    "team", "staff", "founder", "founders", "co founder", "cofounder", "ceo", "kirtan",
    "umer", "shehzad", "ramwani", "who is behind", "who built", "who builds", "who runs",
    "graduate", "graduates", "computer science", "experts", "csapat", "alapito", "tarsalapito",
    "ugyvezeto", "kik allnak", "ki epiti", "munkatarsak", "szakertok", "informatikus",
  ];
  if (hasPhrase(q, asksTeam)) {
    const members = home.team.members.slice(0, 2).map((m) => `${m.name} (${m.role})`).join(" · ");
    return {
      text:
        lang === "hu"
          ? `A Zen Automationt informatikus diplomás AI-automatizálási szakértők vezetik: ${members}. Csapatunk lefedi a munkafolyamat- és API-mérnökséget, a kétnyelvű beszélgető AI-t és hangügynököket, valamint az ügyfélbevezetést és támogatást.`
          : `Zen Automation is led by computer science graduates and AI automation experts: ${members}. Our studio also covers workflow and API engineering, bilingual EN/HU conversational AI and voice agents, and client onboarding and ongoing care.`,
      person: false,
    };
  }

  // 3. Explicit request for a person, complaint, appointment, or discount/exception
  const wantsPerson = [
    "talk to a person", "speak to a human", "real person", "human agent", "talk to someone", "call me",
    "book a call", "appointment with you", "contact", "complaint", "discount", "exception", "refund",
    "emberrel", "valodi ember", "munkatars", "kapcsolat", "felhiv", "panasz", "kedvezmeny", "kivetel",
  ];
  if (hasPhrase(q, wantsPerson)) {
    const isDiscount = hasPhrase(q, ["discount", "exception", "kedvezmeny", "kivetel"]);
    return {
      text:
        lang === "hu"
          ? isDiscount
            ? "A kedvezményekről vagy kivételekről nem tudok nyilatkozni. Kérjük, írjon csapatunknak az alábbi elérhetőségek egyikén."
            : "Szívesen összekötöm a csapatunkkal. Az alábbi elérhetőségeken közvetlenül tud írni nekünk."
          : isDiscount
            ? "I do not know whether a discount or exception is possible. Please reach out to our team using the contact options below."
            : "Of course—you can write directly to our team using the contact options below.",
      person: true,
    };
  }

  // 4. Specific tool check ("Do you connect to Billingo / Számlázz.hu / Gmail?")
  for (const alias of TOOL_ALIASES) {
    if (alias.match.some((m) => q.includes(m))) {
      const toolName = alias.canonical[lang];
      const matches = SERVICE_KEYS.filter((key) => {
        if (key === "custom") return false;
        const tools = serviceDetails[key].tools.map((t) => (typeof t === "string" ? t : t[lang]));
        return tools.some((t) => normalize(t) === normalize(toolName));
      }).map((key) => home.services[key].title);

      if (matches.length) {
        return {
          text:
            lang === "hu"
              ? `Igen, a(z) ${toolName} eszközhöz csatlakozni tudunk ezeknél a szolgáltatásoknál: ${matches.join(", ")}. Az ingyenes felmérés során közösen ellenőrizzük a pontos összekapcsolást.`
              : `Yes, we can connect to ${toolName} for: ${matches.join(", ")}. We confirm the exact setup for your account during the free check.`,
          person: false,
        };
      }
    }
  }

  // 5. Pricing / cost / quote (offers a person per instructions.ts)
  if (hasPhrase(q, ["how much", "what does it cost", "price", "pricing", "cost", "quote", "fee", "mennyibe", "kerul", "arak", "arazas", "ajanlat", "koltseg"]) || hasToken(tokens, ["ar", "arak", "dij"])) {
    const answer = faqAt("cost") ?? home.faq.items[0]?.answer;
    return {
      text:
        lang === "hu"
          ? `${answer} Ha pontos árat szeretne a saját feladatára, írjon csapatunknak az alábbi elérhetőségeken.`
          : `${answer} If you would like a quote for your business, you can reach our team using the contact options below.`,
      person: true,
    };
  }

  // 6. Change tools / technical staff
  if (hasPhrase(q, ["change our tools", "switch software", "new software", "replace our tools", "existing tools", "le kell cserel", "uj szoftver", "meglevo eszkoz"])) {
    return { text: faqAt("change our tools") ?? home.faq.items[1]?.answer, person: false };
  }
  if (hasPhrase(q, ["technical", "developer", "coding", "engineer", "muszaki", "fejleszto", "programoz"])) {
    return {
      text:
        faqAt("technical staff") ??
        (lang === "hu"
          ? "Nem kell műszaki csapat. Mindent beállítunk, együtt leteszteljük, és érthető kezelést adunk át."
          : "No technical staff is needed. We set everything up, test it with you and leave simple controls in plain language."),
      person: false,
    };
  }

  // 7. Unsure / robotic / mistakes / guardrails
  if (hasPhrase(q, ["unsure", "robotic", "mistake", "mistakes", "wrong", "hallucinat", "guardrail", "approve", "bizonytalan", "robotikus", "hiba", "hibazik", "jovahagy"])) {
    return {
      text:
        lang === "hu"
          ? `${faqAt("unsure") ?? ""} ${faqAt("robotic") ?? ""}`.trim()
          : `${faqAt("unsure") ?? ""} ${faqAt("robotic") ?? ""}`.trim(),
      person: false,
    };
  }

  // 8. Contracts / lock-ins
  if (hasPhrase(q, ["contract", "contracts", "lock-in", "lock in", "cancel", "ownership", "own it", "szerzodes", "kotottseg", "lemond"])) {
    return { text: faqAt("contracts") ?? UNSURE[lang], person: false };
  }

  // 9. Languages (EN / HU)
  if (hasPhrase(q, ["hungarian", "english", "bilingual", "language", "magyar", "angol", "ketnyelvu", "nyelv"])) {
    return { text: faqAt("english and hungarian") ?? UNSURE[lang], person: false };
  }

  // 10. Data privacy / GDPR / storage
  if (hasPhrase(q, ["gdpr", "privacy", "data", "security", "secure", "safe", "stored", "kept", "adat", "adatvedelem", "tarol", "biztonsag"])) {
    return {
      text:
        lang === "hu"
          ? `${faqAt("data kept") ?? ""} A részletes adatvédelmi szabályokat az Adatvédelem oldalon találja.`
          : `${faqAt("data kept") ?? ""} You can also review our full Privacy page for how this website handles data.`,
      person: false,
    };
  }

  // 11. Timeline / process / starting small
  if (hasPhrase(q, ["start small", "one small", "just one", "egyetlen", "kicsiben"])) {
    return { text: faqAt("one small") ?? UNSURE[lang], person: false };
  }
  if (hasPhrase(q, ["how long", "first project", "timeline", "take", "mennyi ido", "meddig tart", "elso projekt"])) {
    const steps = home.process.steps.map((s, i) => `${i + 1}. ${s.name}`).join(" ");
    return {
      text:
        lang === "hu"
          ? `${faqAt("how long") ?? ""} A folyamatunk négy lépésből áll: ${steps}.`
          : `${faqAt("how long") ?? ""} Our process follows four steps: ${steps}.`,
      person: false,
    };
  }
  if (hasPhrase(q, ["process", "how it works", "how do you work", "steps", "folyamat", "lepesek", "munkamodszer"])) {
    const summary = home.process.steps.map((s) => `${s.name} (${s.result})`).join(", ");
    return {
      text:
        lang === "hu"
          ? `Négy egyszerű lépésben dolgozunk: ${summary}.`
          : `We work in four clear steps: ${summary}.`,
      person: false,
    };
  }

  // 12. Specific service lookup
  for (const key of SERVICE_KEYS) {
    if (hasPhrase(q, SERVICE_KEYWORDS[key])) {
      const s = home.services[key];
      const d = serviceDetails[key];
      const tools = d.tools.map((t) => (typeof t === "string" ? t : t[lang])).join(", ");
      return {
        text:
          lang === "hu"
            ? `${s.title}: ${d.does.hu} Mindig Ön hagyja jóvá: ${d.approves.hu.toLowerCase()} Kapcsolható eszközök: ${tools}.`
            : `${s.title}: ${d.does.en} You always approve: ${d.approves.en.toLowerCase()} Can connect to: ${tools}.`,
        person: false,
      };
    }
  }

  // 13. What does an AI automation agency build / services overview
  if (
    hasPhrase(q, ["what do you build", "what do you do", "services", "agency", "mit epit", "mit csinal", "szolgaltatas", "ugynokseg"]) ||
    hasToken(tokens, ["agency", "services", "automate", "automation", "ugynokseg", "automatizalas"])
  ) {
    return { text: faqAt("actually build") ?? home.hero.text, person: false };
  }

  // 14. Unmatched Zen/other question -> honest unsure + offer person
  return { text: UNSURE[lang], person: true };
}

/**
 * Local built-in fallback used when no external AI model key (GROQ_API_KEY / ANTHROPIC_API_KEY)
 * or RATE_LIMIT_SALT is configured — keeps the exact same signed-history contract as answerQuestion.
 */
export async function answerLocally(
  body: unknown,
  getContent: (language: Language) => Promise<HomeContent>,
  secret: string,
): Promise<ChatResult> {
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) return { problem: "invalid" };
  const { history, signature, question, language } = parsed.data;
  if (!isOurs(history, signature, secret)) return { problem: "invalid" };
  if (history.length >= MAX_QUESTIONS * 2) return { problem: "full" };

  const [homeEn, homeHu] = await Promise.all([getContent("en"), getContent("hu")]);
  const { text, person } = matchAgencyAnswer(question, homeEn, homeHu, language);
  const next: ChatMessage[] = [
    ...history,
    { role: "user", content: question },
    { role: "assistant", content: text },
  ];
  return { history: next, signature: sign(next, secret), person };
}
