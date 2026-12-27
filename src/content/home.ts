import type { Text } from '../lib/i18n';

// Hungarian copy: written by AI, to be reviewed by a native speaker before launch.

export const homeMeta = {
  title: {
    en: 'Zen Automation: busywork, untangled',
    hu: 'Zen Automation: rutinmunka, kibogozva',
  },
  description: {
    en: 'AI and automation for small and medium businesses in Hungary. We take enquiries, invoices, bookings and admin off your desk.',
    hu: 'AI és automatizálás magyarországi kis- és középvállalkozásoknak. Levesszük a válláról a megkereséseket, a számlákat, a foglalásokat és az adminisztrációt.',
  },
} satisfies Record<string, Text>;

export const hero = {
  /** Each entry is one line of the headline. */
  headline: {
    // NATIVE REVIEW NEEDED (hu). Alternative: "Kibogozzuk a rutinmunkát."
    en: ['Busywork,', 'untangled.'],
    hu: ['Rutinmunka,', 'kibogozva.'],
  },
  text: {
    en: 'We build AI and automation that handles your enquiries, invoices, bookings and admin, so your team can do the real job.',
    hu: 'AI-megoldásokat és automatizálást építünk, amelyek intézik a megkereséseket, a számlákat, a foglalásokat és az adminisztrációt, hogy a csapata a valódi munkával foglalkozhasson.',
  },
  primary: { en: 'Book a free automation check', hu: 'Ingyenes felmérést kérek' },
  secondary: { en: 'See what we automate', hu: 'Mit automatizálunk?' },
};

export const tools = {
  text: {
    en: 'Works with the tools you already use.',
    hu: 'Azokkal az eszközökkel működik, amelyeket már használ.',
  },
  pause: { en: 'Pause the moving row', hu: 'A mozgó sor megállítása' },
  /** icon: name in Simple Icons. Without an icon the name is set as plain text. */
  list: [
    { name: 'Gmail', icon: 'siGmail' },
    { name: 'Google Calendar', icon: 'siGooglecalendar' },
    { name: 'Google Sheets', icon: 'siGooglesheets' },
    { name: 'WhatsApp', icon: 'siWhatsapp' },
    { name: 'HubSpot', icon: 'siHubspot' },
    { name: 'Notion', icon: 'siNotion' },
    { name: 'Shopify', icon: 'siShopify' },
    { name: 'WooCommerce' },
    { name: 'Stripe', icon: 'siStripe' },
    { name: 'Számlázz.hu' },
    { name: 'Billingo' },
  ] as { name: string; icon?: string }[],
};

export const day = {
  headline: {
    en: ['Five jobs.', 'One line.'],
    hu: ['Öt feladat.', 'Egy vonal.'],
  },
  closing: {
    en: 'Your team only sees what needs a decision.',
    hu: 'A csapata csak azt látja, amiben dönteni kell.',
  },
  /** In the order of the day. "object" picks the drawing in JobObject.astro. */
  jobs: [
    { object: 'email', time: '08:10', name: { en: 'Email', hu: 'E-mail' }, state: { en: 'Answered', hu: 'Megválaszolva' } },
    { object: 'invoice', time: '09:25', name: { en: 'PDF invoice', hu: 'PDF-számla' }, state: { en: 'Recorded', hu: 'Rögzítve' } },
    { object: 'booking', time: '11:40', name: { en: 'Booking request', hu: 'Foglalási kérés' }, state: { en: 'Booked', hu: 'Lefoglalva' } },
    { object: 'quote', time: '14:05', name: { en: 'Unanswered quote', hu: 'Válasz nélküli ajánlat' }, state: { en: 'Followed up', hu: 'Utánkövetve' } },
    { object: 'sheet', time: '16:30', name: { en: 'Spreadsheet', hu: 'Táblázat' }, state: { en: 'Reported', hu: 'Összesítve' } },
  ] as const,
};

export const servicesSection = {
  headline: { en: 'What we take off your desk.', hu: 'Amit leveszünk a válláról.' },
  more: { en: 'See how it works', hu: 'Így működik' },
} satisfies Record<string, Text>;

/**
 * Taken from the old contact.html and about.html. New in Hungarian, and so
 * NATIVE REVIEW NEEDED: headline.hu, message.hu and subject.hu.
 */
export const contact = {
  headline: { en: 'What should we untangle first?', hu: 'Mit bogozzunk ki először?' },
  text: {
    en: 'Tell us a little about your business and where enquiries wait. We will reply with honest first thoughts \u2013 no sales script, no obligation.',
    hu: 'Meséljen egy kicsit a vállalkozásáról, és arról, hol várakoznak a megkeresések. Őszinte első gondolatokkal válaszolunk \u2013 értékesítési szöveg és kötelezettség nélkül.',
  },
  whatsapp: { en: 'Message us on WhatsApp', hu: 'Írjon WhatsAppon' },
  emailLabel: { en: 'Email', hu: 'E-mail' },
  email: { en: 'Send an email', hu: 'E-mail írása' },
  /** Filled in for the visitor, who can change it before sending. */
  message: {
    en: 'Hello Zen Automation, I would like a free automation check for my business.',
    hu: 'Üdvözlöm! Ingyenes felmérést szeretnék kérni a vállalkozásom számára.',
  },
  subject: { en: 'Free automation check', hu: 'Ingyenes felmérés' },
  stepsTitle: { en: 'What happens next', hu: 'Mi történik utána' },
  steps: {
    en: [
      'We read your message and reply personally on WhatsApp or email.',
      'We ask a few short questions to understand where enquiries wait.',
      'We tell you honestly whether automation can help, and what the smallest useful first step would be.',
    ],
    hu: [
      'Elolvassuk az üzenetét, és személyesen válaszolunk WhatsAppon vagy e-mailben.',
      'Néhány rövid kérdést teszünk fel, hogy megértsük, hol várakoznak a megkeresések.',
      'Őszintén elmondjuk, segíthet-e az automatizálás, és mi lenne a legkisebb hasznos első lépés.',
    ],
  },
  /** Remove once the business is registered. */
  status: {
    en: 'Zen Automation is at the beginning. We are preparing our first pilot projects and putting the registrations and permissions in place that we need to take on paid work in Hungary.',
    hu: 'A Zen Automation az elején tart. Első kísérleti projektjeinket készítjük elő, és intézzük azokat a nyilvántartásba vételeket és engedélyeket, amelyek a Magyarországon végzett fizetett munkához kellenek.',
  },
};
