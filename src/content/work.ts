import type { Text } from '../lib/i18n';

// Hungarian copy: NATIVE REVIEW NEEDED.

export const workSection = {
  headline: { en: 'What this looks like in practice.', hu: 'Így néz ki a gyakorlatban.' },
  label: { en: 'Sample project', hu: 'Mintaprojekt' },
  before: { en: 'Before', hu: 'Előtte' },
  after: { en: 'After', hu: 'Utána' },
} satisfies Record<string, Text>;

export const workPage = {
  title: { en: 'Work', hu: 'Munkáink' },
  headline: { en: 'Samples now. Real projects next.', hu: 'Most minták. Utána valódi projektek.' },
  text: {
    en: 'These three samples show the kind of work we do. They are not client projects. We are a new studio and do not publish invented case studies.',
    hu: 'Ez a három minta azt mutatja, milyen munkát végzünk. Nem ügyfélprojektek. Új stúdió vagyunk, és nem teszünk közzé kitalált esettanulmányokat.',
  },
} satisfies Record<string, Text>;

export interface Sample {
  /** Picks the drawing in lib/sample-graphics.ts. */
  id: 'accounting' | 'clinic' | 'webshop';
  name: Text;
  problem: Text;
  built: Text;
}

/** Examples only. Do not add results or client names here. */
export const samples: Sample[] = [
  {
    id: 'accounting',
    name: { en: 'An accounting office sorts its invoices', hu: 'Egy könyvelőiroda rendezi a számláit' },
    problem: {
      en: 'Invoices arrive in five places and someone retypes every one of them.',
      hu: 'A számlák öt helyről érkeznek, és valaki mindegyiket újra begépeli.',
    },
    built: {
      en: 'One inbox that reads each invoice, files it under the right client and asks about the unclear ones.',
      hu: 'Egyetlen postafiók, amely beolvassa a számlákat, a megfelelő ügyfélhez sorolja őket, és rákérdez a nem egyértelműekre.',
    },
  },
  {
    id: 'clinic',
    name: { en: 'A clinic fills cancelled appointments', hu: 'Egy rendelő betölti a lemondott időpontokat' },
    problem: {
      en: 'A patient cancels in the morning and the chair stays empty.',
      hu: 'Egy páciens reggel lemondja az időpontját, és a szék üresen marad.',
    },
    built: {
      en: 'A waiting list that offers the free time to the next patient and updates the calendar.',
      hu: 'Várólista, amely felajánlja a szabad időpontot a következő páciensnek, és frissíti a naptárt.',
    },
  },
  {
    id: 'webshop',
    name: { en: 'A webshop answers order questions', hu: 'Egy webáruház válaszol a rendelési kérdésekre' },
    problem: {
      en: '“Where is my parcel?” arrives all day, on every channel.',
      hu: 'A „Hol a csomagom?” kérdés egész nap érkezik, minden csatornán.',
    },
    built: {
      en: 'An assistant that looks up the order, answers, and passes complaints to a person.',
      hu: 'Asszisztens, amely megkeresi a rendelést, válaszol, a panaszokat pedig embernek adja át.',
    },
  },
];

export interface Testimonial {
  quote: Text;
  name: string;
  company: string;
  isPlaceholder?: boolean;
}

/**
 * Real quotes only, used with written permission. The section appears on the Work
 * page as soon as there is one entry here, and stays hidden until then.
 */
export const testimonials: Testimonial[] = [];
export const testimonialsHeadline: Text = { en: 'In their words.', hu: 'Az ő szavaikkal.' };
