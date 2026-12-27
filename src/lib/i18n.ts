export type Lang = 'en' | 'hu';

/** Every piece of copy exists in both languages. TypeScript fails if one is missing. */
export type Text = Record<Lang, string>;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Builds a link to a section of the home page, usable from every page. */
export const section = (lang: Lang, id: string) => `${href(lang)}#${id}`;

/** Builds a link that respects the GitHub Pages base path and the language. */
export function href(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/|\/$/g, '');
  return [base, lang === 'hu' ? 'hu' : '', clean].filter(Boolean).join('/') + '/';
}
