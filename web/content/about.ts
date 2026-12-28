import type { Text } from "./site";

// NATIVE REVIEW NEEDED: every Hungarian text.

export const aboutPage = {
  headline: { en: "A new studio, built on a simple promise.", hu: "Új stúdió, egyszerű ígérettel." },
  text: {
    en: "We take the repeated work off your desk. The judgment stays with you.",
    hu: "Levesszük a válláról az ismétlődő munkát. A döntés Önnél marad.",
  },
  description: {
    en: "Who is behind Zen Automation, how we decide and where we are now.",
    hu: "Kik állnak a Zen Automation mögött, hogyan döntünk, és hol tartunk most.",
  },
  storyTitle: { en: "Why the name", hu: "Miért ez a név" },
  story: {
    en: "Zen is about calm: fewer missed chances, less chasing, less guilt about the message you meant to answer. We set up practical AI and automation, so a small team can keep up without hiring a call centre.",
    hu: "A zen a nyugalomról szól: kevesebb elszalasztott lehetőség, kevesebb utánajárás, kevesebb bűntudat a megválaszolatlan üzenetek miatt. Gyakorlati AI-megoldásokat és automatizálást állítunk be, hogy egy kis csapat is győzze a munkát, call center nélkül.",
  },
  nowTitle: { en: "Where we are now", hu: "Hol tartunk most" },
  // Change this once the business is registered.
  now: {
    en: "Zen Automation is at the beginning. We are preparing our first pilot projects and putting the registrations and permissions in place that we need to take on paid work in Hungary.",
    hu: "A Zen Automation az elején tart. Első kísérleti projektjeinket készítjük elő, és intézzük azokat a nyilvántartásba vételeket és engedélyeket, amelyek a Magyarországon végzett fizetett munkához kellenek.",
  },
  principlesTitle: { en: "How we decide", hu: "Ahogyan döntünk" },
  projectsTitle: { en: "Work we can show.", hu: "Munkák, amelyeket megmutathatunk." },
  projectLink: { en: "Visit the project", hu: "A projekt megnyitása" },
} satisfies Record<string, Text>;

export const principles: { name: Text; text: Text }[] = [
  {
    name: { en: "Reply first", hu: "Először válasz" },
    text: {
      en: "A customer who hears back quickly feels looked after, even if the answer is not final yet.",
      hu: "Aki gyorsan visszajelzést kap, úgy érzi, törődnek vele, még ha a válasz nem is végleges.",
    },
  },
  {
    name: { en: "Say what will happen", hu: "Mondjuk el, mi fog történni" },
    text: {
      en: "We explain in plain words what it does, when it sends and what it will never do.",
      hu: "Érthetően elmagyarázzuk, mit tesz, mikor küld, és mit nem tesz soha.",
    },
  },
  {
    name: { en: "One gap at a time", hu: "Egyszerre egy rés" },
    text: { en: "We start where the pain is clearest and build from there.", hu: "Ott kezdjük, ahol a legégetőbb a hiány, és onnan építkezünk." },
  },
  {
    name: { en: "No invented proof", hu: "Nincs kitalált bizonyíték" },
    text: { en: "We do not show fake logos, reviews or numbers.", hu: "Nem mutatunk hamis logókat, értékeléseket vagy számokat." },
  },
];
