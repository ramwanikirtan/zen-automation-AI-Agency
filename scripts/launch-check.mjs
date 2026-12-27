/**
 * npm run launch-check
 * Lists everything that still has to be filled in, set up or decided before launch.
 * Ends with an error code while something is open, so it can guard a deployment.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const folder = join(root, 'src/content');
const open = [];
let count = 0;

/** Walks through the content and reports every record with isPlaceholder: true. */
function walk(value, path) {
  if (!value || typeof value !== 'object') return;
  if (value.isPlaceholder === true) {
    const label = value.question?.en ?? value.role?.en ?? value.label?.en ?? value.name ?? '';
    const sample = [value.name, value.answer?.en, value.text?.en, value.url].find((v) => typeof v === 'string') ?? '';
    open.push(`${path}${label ? `, ${label}` : ''}: ${sample}`);
    count++;
  }
  for (const [key, child] of Object.entries(value)) walk(child, Array.isArray(value) ? `${path}[${key}]` : `${path}.${key}`);
}

const list = (title, items) => {
  console.log(`\n${title}`);
  for (const item of items) console.log(`  - ${item}`);
  if (!items.length) console.log('  none');
};

const reviews = [];
let site;
let details;
for (const file of readdirSync(folder).filter((f) => f.endsWith('.ts')).sort()) {
  const content = await import(pathToFileURL(join(folder, file)).href);
  for (const [name, value] of Object.entries(content)) walk(value, `${file} > ${name}`);
  if (/NATIVE REVIEW NEEDED|to be reviewed by a native/.test(readFileSync(join(folder, file), 'utf8'))) reviews.push(file);
  site ??= content.site;
  details ??= content.contactDetails;
}
list(`Placeholders (${count}), hidden on the live site:`, open);

const env = { ...process.env };
for (const file of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  const path = join(root, file);
  if (!existsSync(path)) continue;
  for (const [, key, value] of readFileSync(path, 'utf8').matchAll(/^\s*([A-Z0-9_]+)\s*=\s*["']?([^"'\r\n]*)/gm)) env[key] ||= value.trim();
}
const missing = ['PUBLIC_WEB3FORMS_KEY', 'PUBLIC_HCAPTCHA_SITEKEY'].filter((key) => !env[key]);
list('Setup that is missing:', missing.map((key) => `${key} is not set, so the contact form is switched off`));

const decisions = [];
if (reviews.length) decisions.push(`Hungarian text waits for a native reviewer: ${reviews.join(', ')}`);
if (/@gmail\.com$/.test(details.email)) decisions.push(`The contact address is a personal Gmail address: ${details.email}`);
if (!site.indexable) decisions.push('Search engines are kept out (site.indexable is false in site.ts)');
if (/hu: 'Tervezet'/.test(readFileSync(join(folder, 'privacy.ts'), 'utf8'))) decisions.push('The privacy notice is a draft and needs a legal review');
list('Decisions and reviews:', decisions);

const total = count + missing.length + decisions.length;
console.log(total ? `\nNot ready to launch: ${total} open points.` : '\nNothing open.');
process.exitCode = total ? 1 : 0;
