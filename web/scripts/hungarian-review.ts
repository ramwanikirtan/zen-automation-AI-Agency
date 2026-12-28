// Writes HUNGARIAN-REVIEW.md, the list for the native speaker: npm run hungarian
import { writeFileSync } from "node:fs";
import * as about from "../content/about.ts";
import * as chat from "../content/chat.ts";
import * as contact from "../content/contact.ts";
import { homeEn } from "../content/home.ts";
import { homeHu } from "../content/home.hu.ts";
import * as privacy from "../content/privacy.ts";
import * as services from "../content/services.ts";
import * as site from "../content/site.ts";
import { confirmationMessage } from "../lib/email/messages.ts";

type Pair = [en: string, hu: string];
/** Fields that are not words. */
const SKIP = new Set(["href", "icon", "colour", "at", "value", "language", "whatsappUrl"]);

function sideBySide(en: unknown, hu: unknown, found: Pair[]) {
  if (typeof en === "string" && typeof hu === "string") {
    if (en !== hu && !found.some(([a, b]) => a === en && b === hu)) found.push([en, hu]);
  } else if (en && hu && typeof en === "object" && typeof hu === "object") {
    for (const key of Object.keys(en)) {
      if (!SKIP.has(key)) sideBySide((en as Record<string, unknown>)[key], (hu as Record<string, unknown>)[key], found);
    }
  }
}

function pairs(value: unknown, found: Pair[]) {
  if (!value || typeof value !== "object") return;
  const { en, hu } = value as { en?: unknown; hu?: unknown };
  if (typeof en === "string" && typeof hu === "string") {
    if (en !== hu) found.push([en, hu]);
  } else Object.values(value).forEach((part) => pairs(part, found));
}

const home: Pair[] = [];
sideBySide(homeEn, homeHu, home);
const list = (value: unknown) => { const found: Pair[] = []; pairs(value, found); return found; };
const mail = [confirmationMessage("en"), confirmationMessage("hu")].map((m) => [m.subject, ...m.text.split("\n\n")]);

const parts: [title: string, file: string, texts: Pair[]][] = [
  ["Home page, team and questions", "content/home.hu.ts (team and questions: dashboard)", home],
  ["Menu, footer and descriptions", "content/site.ts", list(site)],
  ["Services page", "content/services.ts", list(services)],
  ["About page", "content/about.ts", list(about)],
  ["Contact and 404 pages", "content/contact.ts", list(contact)],
  ["AI chat", "content/chat.ts", list(chat)],
  ["Privacy page (also needs legal review)", "content/privacy.ts", list(privacy)],
  ["Confirmation email", "lib/email/messages.ts", mail[0].map((en, i): Pair => [en, mail[1][i]])],
];

const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");
const count = parts.reduce((sum, [, , texts]) => sum + texts.length, 0);
writeFileSync(new URL("../HUNGARIAN-REVIEW.md", import.meta.url), `# Hungarian text for review

A native speaker has not checked these ${count} texts yet. Please read the Hungarian, compare it with the English, and write any correction in the last column. The website addresses the reader as "Ön".

${parts.map(([title, file, texts]) => `## ${title}

Where it is: ${file}

| English | Hungarian | Correction |
|---|---|---|
${texts.map(([en, hu]) => `| ${cell(en)} | ${cell(hu)} | |`).join("\n")}
`).join("\n")}`);
console.log(`HUNGARIAN-REVIEW.md lists ${count} texts.`);
