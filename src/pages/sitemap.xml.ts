import type { APIRoute } from 'astro';
import { nav } from '../content/site';
import { href, type Lang } from '../lib/i18n';

export const GET: APIRoute = ({ site: origin }) => {
  const url = (lang: Lang, path: string) => new URL(href(lang, path), origin).href;
  const entries = ['', ...nav.map((n) => n.path), 'privacy'].flatMap((path) =>
    (['en', 'hu'] as const).map(
      (lang) =>
        `<url><loc>${url(lang, path)}</loc>${(['en', 'hu'] as const).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(l, path)}"/>`).join('')}</url>`,
    ),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
