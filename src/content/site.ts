import type { Text } from '../lib/i18n';

// Hungarian copy: written by AI, to be reviewed by a native speaker before launch.

export const site = {
  name: 'Zen Automation',
  /** Keeps search engines away. Set to true only when the site is ready. */
  indexable: false,
};

export const nav: { path: string; label: Text }[] = [
  { path: 'services', label: { en: 'Services', hu: 'Szolgáltatások' } },
  { path: 'work', label: { en: 'Work', hu: 'Munkáink' } },
  { path: 'about', label: { en: 'About', hu: 'Rólunk' } },
  { path: 'contact', label: { en: 'Contact', hu: 'Kapcsolat' } },
];

export const ui = {
  bookShort: { en: 'Book a free check', hu: 'Ingyenes felmérés' },
  menu: { en: 'Menu', hu: 'Menü' },
  close: { en: 'Close', hu: 'Bezárás' },
  mainNav: { en: 'Main menu', hu: 'Főmenü' },
  language: { en: 'Language', hu: 'Nyelv' },
  skip: { en: 'Skip to content', hu: 'Ugrás a tartalomra' },
  homeLink: { en: 'Zen Automation, home page', hu: 'Zen Automation, főoldal' },
} satisfies Record<string, Text>;
