/**
 * Addresses of the old site. GitHub Pages cannot send redirects itself, so each one
 * is a small page that forwards the visitor and has a normal link as a fallback.
 * The old site kept Hungarian under the same address with ?lang=hu or a stored choice.
 */
import type { APIRoute } from 'astro';
import { moved } from '../content/form';
import { site } from '../content/site';
import { href } from '../lib/i18n';

const pages: Record<string, { path: string; hash?: string }> = {
  demo: { path: '', hash: '#try' },
  pricing: { path: 'contact', hash: '#faq' },
  'who-we-help': { path: 'work' },
  about: { path: 'about' },
  contact: { path: 'contact' },
  services: { path: 'services' },
  privacy: { path: 'privacy' },
};

export const getStaticPaths = () => Object.keys(pages).map((legacy) => ({ params: { legacy } }));

export const GET: APIRoute = ({ params, site: origin }) => {
  const { path, hash = '' } = pages[params.legacy!];
  const [en, hu] = [href('en', path) + hash, href('hu', path) + hash];
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${moved.title.en} | ${site.name}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${new URL(href('en', path), origin)}">
<script>
var hu = new URLSearchParams(location.search).get('lang');
try { hu = hu || localStorage.getItem('zen-lang'); } catch (e) {}
location.replace(hu === 'hu' ? '${hu}' : '${en}');
</script>
<noscript><meta http-equiv="refresh" content="0; url=${en}"></noscript>
<style>body{margin:0;padding:15vh 24px;background:#0B2B24;color:#E9EFEB;font:18px/1.55 Arial,sans-serif}a{display:inline-block;padding:10px 0;color:inherit}</style>
</head>
<body>
<p>${moved.title.en}<br><a href="${en}">${moved.link.en}</a></p>
<p lang="hu">${moved.title.hu}<br><a href="${hu}">${moved.link.hu}</a></p>
</body>
</html>
`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};
