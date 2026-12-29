import type { ChatProblem } from "@/lib/chat/schema";
import type { SubmitResult } from "@/lib/leads/submit";
import type { Text } from "./site";

// The AI chat. NATIVE REVIEW NEEDED: every Hungarian text.

/** Said by the chat when the AI has no usable answer. */
export const UNSURE: Text = {
  en: "I can’t answer that one well. A person on our team can.",
  hu: "Erre nem tudok jó választ adni. Egy munkatársunk viszont tud.",
};

export const chat = {
  open: { en: "Ask Zee", hu: "Kérdezze Zee-t" },
  title: { en: "Zee — Zen AI assistant", hu: "Zee — Zen AI-asszisztens" },
  notPerson: { en: "Zen Automation AI assistant", hu: "Zen Automation AI-asszisztens" },
  close: { en: "Close the chat", hu: "Csevegés bezárása" },
  hello: {
    en: "Hello! I am Zee, Zen Automation’s AI assistant. I can answer questions about our services, team and how we work.",
    hu: "Jó napot! Zee vagyok, a Zen Automation AI-asszisztense. A szolgáltatásainkról, a csapatunkról és a munkamódszerünkről tudok válaszolni.",
  },
  care: { en: "I can make mistakes. Please leave out private details.", hu: "Tévedhetek. Kérjük, ne írjon személyes adatokat." },
  privacy: { en: "Privacy", hu: "Adatvédelem" },
  question: { en: "Your question", hu: "Az Ön kérdése" },
  send: { en: "Send", hu: "Küldés" },
  you: { en: "You:", hu: "Ön:" },
  ai: { en: "AI:", hu: "AI:" },
  thinking: { en: "The AI is writing", hu: "Az AI ír" },
  person: { en: "Talk to a person", hu: "Emberrel beszélnék" },
  reach: { en: "Reach a person", hu: "Így éri el munkatársunkat" },
  notLive: {
    en: "Nobody joins this chat live. Write to us, and a person will answer you.",
    hu: "Ebbe a csevegésbe nem kapcsolódik be élőben senki. Írjon nekünk, és egy munkatársunk válaszol.",
  },
  leave: { en: "Leave your details", hu: "Adja meg az elérhetőségét" },
  message: { en: "What would you like to know?", hu: "Mit szeretne tudni?" },
  consent: {
    en: "I agree that Zen Automation saves these details and this chat to answer me.",
    hu: "Hozzájárulok, hogy a Zen Automation a válaszadáshoz elmentse ezeket az adatokat és ezt a csevegést.",
  },
  sendDetails: { en: "Send to a person", hu: "Küldés munkatársunknak" },
  back: { en: "Back to the chat", hu: "Vissza a csevegéshez" },
  restart: { en: "Start a new chat", hu: "Új csevegés" },
} satisfies Record<string, Text>;

export const chatProblems: Record<ChatProblem, Text> = {
  invalid: { en: "This chat can’t go on. Please start a new one.", hu: "Ez a csevegés nem folytatható. Kérjük, kezdjen újat." },
  full: { en: "This chat has reached its limit of 20 questions. A person can help you from here.", hu: "Ez a csevegés elérte a 20 kérdéses határt. Innen egy munkatársunk segít tovább." },
  tooMany: { en: "You have reached today’s limit of questions. A person can help you from here.", hu: "Elérte a mai kérdések számát. Innen egy munkatársunk segít tovább." },
  busy: { en: "The AI is busy. Please try again in a minute.", hu: "Az AI most túlterhelt. Kérjük, próbálja újra egy perc múlva." },
  off: { en: "The AI is not available right now. A person can help you.", hu: "Az AI most nem érhető el. Egy munkatársunk tud segíteni." },
  error: { en: "The AI could not answer. Please try again, or ask a person.", hu: "Az AI nem tudott válaszolni. Kérjük, próbálja újra, vagy kérdezze munkatársunkat." },
};

export const NO_CONSENT: Text = {
  en: "Please tick the box first. Without it we may not save your details.",
  hu: "Kérjük, először jelölje be a négyzetet. Enélkül nem menthetjük el az adatait.",
};
export const chatPrompts: Record<"en" | "hu", string[]> = {
  en: ["What do you build?", "What does it cost?", "Do we change our tools?", "What if the AI is unsure?"],
  hu: ["Mit építenek?", "Mennyibe kerül?", "Kell új eszköz?", "Ha bizonytalan az AI?"],
};
export type ChatLeadResult = SubmitResult | "noConsent";
