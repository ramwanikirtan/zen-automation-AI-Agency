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
