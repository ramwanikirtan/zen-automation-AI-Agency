import type { Text } from '../lib/i18n';

// Story and principles come from the old about.html, shortened.
// Hungarian copy: NATIVE REVIEW NEEDED.

export const process = {
  headline: { en: ['Small first.', 'Then more.'], hu: ['Először kicsiben.', 'Aztán többet.'] },
  steps: [
    { name: { en: 'Check', hu: 'Felmérés' }, text: { en: 'We find the task worth fixing first.', hu: 'Megkeressük azt a feladatot, amelyet először érdemes megoldani.' } },
    { name: { en: 'Plan', hu: 'Terv' }, text: { en: 'You get the scope and a fixed price in writing.', hu: 'Írásban megkapja a feladat leírását és a fix árat.' } },
    { name: { en: 'Build', hu: 'Megvalósítás' }, text: { en: 'We build it and test it with your tools and your team.', hu: 'Megépítjük, és az Ön eszközeivel, a csapatával együtt teszteljük.' } },
    { name: { en: 'Care', hu: 'Gondozás' }, text: { en: 'We watch it, and fix it when something changes.', hu: 'Figyeljük, és kijavítjuk, ha valami megváltozik.' } },
  ] as { name: Text; text: Text }[],
};

export const aboutPage = {
  title: { en: 'About', hu: 'Rólunk' },
  headline: { en: 'A new studio, built on a simple promise.', hu: 'Új stúdió, egyszerű ígérettel.' },
  text: {
    en: 'We take the repeated work off your desk. The judgment stays with you.',
    hu: 'Levesszük a válláról az ismétlődő munkát. A döntés Önnél marad.',
  },
  storyTitle: { en: 'Why the name', hu: 'Miért ez a név' },
  story: {
    en: 'Zen is about calm: fewer missed chances, less chasing, less guilt about the message you meant to answer. We set up practical AI and automation, so a small team can keep up without hiring a call centre.',
    hu: 'A zen a nyugalomról szól: kevesebb elszalasztott lehetőség, kevesebb utánajárás, kevesebb bűntudat a megválaszolatlan üzenetek miatt. Gyakorlati AI-megoldásokat és automatizálást állítunk be, hogy egy kis csapat is győzze a munkát, call center nélkül.',
  },
  principlesTitle: { en: 'How we decide', hu: 'Ahogyan döntünk' },
  principles: [
    { name: { en: 'Reply first.', hu: 'Először válasz.' }, text: { en: 'A customer who hears back quickly feels looked after, even if the answer is not final yet.', hu: 'Aki gyorsan visszajelzést kap, úgy érzi, törődnek vele, még ha a válasz nem is végleges.' } },
    { name: { en: 'Say what will happen.', hu: 'Mondjuk el, mi fog történni.' }, text: { en: 'We explain in plain words what it does, when it sends and what it will never do.', hu: 'Érthetően elmagyarázzuk, mit tesz, mikor küld, és mit nem tesz soha.' } },
    { name: { en: 'One gap at a time.', hu: 'Egyszerre egy rés.' }, text: { en: 'We start where the pain is clearest and build from there.', hu: 'Ott kezdjük, ahol a legégetőbb a hiány, és onnan építkezünk.' } },
    { name: { en: 'No invented proof.', hu: 'Nincs kitalált bizonyíték.' }, text: { en: 'We do not show fake logos, reviews or numbers.', hu: 'Nem mutatunk hamis logókat, értékeléseket vagy számokat.' } },
  ] as { name: Text; text: Text }[],
  nowTitle: { en: 'Where we are now', hu: 'Hol tartunk most' },
};

export const peopleSection = {
  headline: { en: 'The people on the line.', hu: 'Az emberek a vonal mentén.' },
  placeholder: { en: 'Placeholder', hu: 'Helykitöltő' },
} satisfies Record<string, Text>;

export interface Person {
  /** While true, the person is only shown in the local preview. */
  isPlaceholder: boolean;
  name: string;
  /** Shown on a plain panel until there is a photo. */
  initials: string;
  /** File in public/people/, for example "anna.jpg". */
  photo?: string;
  linkedin?: string;
  role: Text;
  sentence: Text;
}

/**
 * Fill in a real name, set isPlaceholder to false, and the person appears on the
 * live site. If the founder is also the CEO, delete the second entry and change
 * the first role to "Founder and CEO".
 */
export const people: Person[] = [
  {
    isPlaceholder: true,
    name: '[Founder name]',
    initials: 'F',
    role: { en: 'Founder', hu: 'Alapító' },
    sentence: { en: 'I started Zen because good teams lose their evenings to admin.', hu: 'Azért indítottam a Zent, mert a jó csapatok estéit elviszi az adminisztráció.' },
  },
  {
    isPlaceholder: true,
    name: '[CEO name]',
    initials: 'C',
    role: { en: 'CEO', hu: 'Ügyvezető' },
    sentence: { en: 'I make sure every project starts with a real problem.', hu: 'Arra ügyelek, hogy minden projekt valódi problémából induljon.' },
  },
  {
    isPlaceholder: true,
    name: '[Team member]',
    initials: 'E',
    role: { en: 'Automation engineer', hu: 'Automatizálási mérnök' },
    sentence: { en: 'I connect the tools that refuse to talk to each other.', hu: 'Összekötöm azokat az eszközöket, amelyek nem hajlandók beszélni egymással.' },
  },
  {
    isPlaceholder: true,
    name: '[Team member]',
    initials: 'D',
    role: { en: 'AI solutions designer', hu: 'AI-megoldástervező' },
    sentence: { en: 'I teach the assistant when to ask a person.', hu: 'Megtanítom az asszisztensnek, mikor kérdezzen meg egy embert.' },
  },
  {
    isPlaceholder: true,
    name: '[Team member]',
    initials: 'S',
    role: { en: 'Client success lead', hu: 'Ügyfélkapcsolati vezető' },
    sentence: { en: 'I am the one you call after launch.', hu: 'Engem hív az indulás után.' },
  },
];
