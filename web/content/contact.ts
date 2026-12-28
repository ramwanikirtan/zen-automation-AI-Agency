import type { Text } from "./site";

// The Contact page and the 404 page. NATIVE REVIEW NEEDED: every Hungarian text.

export const contactPage = {
  description: {
    en: "Tell us about one job that eats your week. We look at it for free and answer you personally.",
    hu: "Meséljen egy feladatról, amely elviszi a hetét. Ingyen megnézzük, és személyesen válaszolunk.",
  },
  stepsTitle: { en: "What happens next", hu: "Mi történik ezután" },
} satisfies Record<string, Text>;

export const contactSteps: Text[] = [
  { en: "We read your message and answer you personally by email.", hu: "Elolvassuk az üzenetét, és személyesen, e-mailben válaszolunk." },
  {
    en: "We ask a few short questions to understand the job and the tools you use.",
    hu: "Néhány rövid kérdést teszünk fel, hogy megértsük a feladatot és a használt eszközeit.",
  },
  {
    en: "We tell you honestly whether an agent can help, and what the smallest useful first step would be.",
    hu: "Őszintén elmondjuk, segíthet-e egy ügynök, és mi lenne a legkisebb hasznos első lépés.",
  },
];

export const notFoundPage = {
  headline: { en: "This page is not here.", hu: "Ez az oldal nincs itt." },
  text: { en: "The address may be mistyped, or the page has moved.", hu: "Lehet, hogy elírta a címet, vagy az oldal máshová került." },
  home: { en: "Go to the home page", hu: "Vissza a főoldalra" },
} satisfies Record<string, Text>;
