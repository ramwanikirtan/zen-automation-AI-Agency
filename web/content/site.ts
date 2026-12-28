export type Language = "en" | "hu";

/** One text in both languages. Hungarian: NATIVE REVIEW NEEDED, wherever this is used. */
export type Text = Record<Language, string>;

export type PageKey = "home" | "services" | "about" | "contact" | "privacy";

const SLUGS: Record<PageKey, string> = { home: "", services: "services", about: "about", contact: "contact", privacy: "privacy" };

export function path(language: Language, page: PageKey) {
  return "/" + [language === "hu" && "hu", SLUGS[page]].filter(Boolean).join("/");
}

export const other = (language: Language): Language => (language === "en" ? "hu" : "en");

/** Each language is named in its own language. */
export const LANGUAGE_NAMES: Text = { en: "English", hu: "Magyar" };

export const site = {
  description: {
    en: "Zen Automation builds AI agents that answer customers, file invoices, fill your calendar and chase quotes.",
    hu: "A Zen Automation AI-ügynököket épít, amelyek válaszolnak az ügyfeleknek, iktatják a számlákat, megtöltik a naptárát és utánajárnak az ajánlatoknak.",
  },
  howItHelps: { en: "How it helps", hu: "Így segít" },
  process: { en: "Process", hu: "Folyamat" },
  services: { en: "Services", hu: "Szolgáltatások" },
  about: { en: "About", hu: "Rólunk" },
  contact: { en: "Contact", hu: "Kapcsolat" },
  privacy: { en: "Privacy", hu: "Adatvédelem" },
  howEachWorks: { en: "See how each job works", hu: "Így működnek egyenként" },
  yourDetails: { en: "How we handle them", hu: "Így kezeljük őket" },
} satisfies Record<string, Text>;
