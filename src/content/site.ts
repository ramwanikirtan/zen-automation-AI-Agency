import type { Text } from '../lib/i18n';

// Hungarian copy: written by AI, to be reviewed by a native speaker before launch.

export const site = {
  name: 'Zen Automation',
  /** Keeps search engines away. Set to true only when the site is ready. */
  indexable: false,
};

/** The main menu. Every path is a page in src/pages, in both languages. */
export const nav: { path: string; label: Text }[] = [
  { path: 'services', label: { en: 'Services', hu: 'Szolgáltatások' } },
  { path: 'work', label: { en: 'Work', hu: 'Munkáink' } },
  { path: 'about', label: { en: 'About', hu: 'Rólunk' } },
  { path: 'contact', label: { en: 'Contact', hu: 'Kapcsolat' } },
];

/** The only contact details that exist so far. Replace the Gmail address before launch. */
export const contactDetails = {
  email: 'ramwanikirtan@gmail.com',
  whatsapp: '36705342407',
  whatsappShown: '+36\u00a070\u00a0534\u00a02407',
};

/**
 * Facts that do not exist yet. "npm run launch-check" lists them, and the live site
 * leaves them out. When a fact is known, fill it in and set isPlaceholder to false.
 */
export const registration = {
  isPlaceholder: true,
  text: {
    en: '[Registered name, address, registration number and tax number]',
    hu: '[Bejegyzett név, székhely, nyilvántartási szám és adószám]',
  },
};
export const bookingLink = { isPlaceholder: true, url: '[Link to the booking calendar]', label: { en: 'Pick a time', hu: 'Időpontfoglalás' } };

export const ui = {
  placeholder: { en: 'Placeholder', hu: 'Helykitöltő' },
  bookShort: { en: 'Book a free check', hu: 'Ingyenes felmérés' },
  privacy: { en: 'Privacy', hu: 'Adatvédelem' },
  menu: { en: 'Menu', hu: 'Menü' },
  close: { en: 'Close', hu: 'Bezárás' },
  mainNav: { en: 'Main menu', hu: 'Főmenü' },
  footerNav: { en: 'Footer menu', hu: 'Lábléc menü' },
  language: { en: 'Language', hu: 'Nyelv' },
  skip: { en: 'Skip to content', hu: 'Ugrás a tartalomra' },
  shareImage: { en: 'A tangled line that becomes straight', hu: 'Egy kusza vonal, amely kiegyenesedik' },
  homeLink: { en: 'Zen Automation, home page', hu: 'Zen Automation, főoldal' },
} satisfies Record<string, Text>;
