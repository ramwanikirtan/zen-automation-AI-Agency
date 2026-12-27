import type { Text } from '../lib/i18n';

// Scripted demo. Nothing here is live AI, and every name and amount is made up.
// Hungarian copy: NATIVE REVIEW NEEDED.

export const tryIt = {
  headline: { en: 'Give us a task.', hu: 'Adjon egy feladatot.' },
  label: { en: 'Demo with sample data', hu: 'Demó mintaadatokkal' },
  choose: { en: 'Choose a task', hu: 'Válasszon feladatot' },
  /** The four steps, the same for every task. */
  steps: [
    { en: 'What arrived', hu: 'Ami érkezett' },
    { en: 'What the AI read', hu: 'Amit az AI kiolvasott' },
    { en: 'What it did', hu: 'Amit elvégzett' },
    { en: 'What you approve', hu: 'Amit Ön hagy jóvá' },
  ],
  replay: { en: 'Replay', hu: 'Újra' },
  back: { en: 'Previous step', hu: 'Előző lépés' },
  next: { en: 'Next step', hu: 'Következő lépés' },
  /** Read out by screen readers. {n} and {name} are filled in. */
  status: { en: 'Step {n} of 4: {name}', hu: '4/{n}. lépés: {name}' },
} satisfies Record<string, Text | Text[]>;

export interface Scenario {
  id: string;
  name: Text;
  /** Where and when it arrived, then the thing itself. */
  source: Text;
  arrived: Text;
  read: { label: Text; value: Text }[];
  did: Text[];
  approve: Text;
}

export const scenarios: Scenario[] = [
  {
    id: 'enquiry',
    name: { en: 'A new enquiry arrives', hu: 'Új megkeresés érkezik' },
    source: { en: 'Email, 21:14', hu: 'E-mail, 21:14' },
    arrived: {
      en: '“We need our office cleaned twice a week from March. What would it cost? Anna Minta”',
      hu: '„Márciustól heti kétszer kellene takarítani az irodánkat. Mennyibe kerülne? Minta Anna”',
    },
    read: [
      { label: { en: 'Who', hu: 'Ki' }, value: { en: 'Anna Minta', hu: 'Minta Anna' } },
      { label: { en: 'Wants', hu: 'Mit kér' }, value: { en: 'Office cleaning', hu: 'Irodatakarítás' } },
      { label: { en: 'How often', hu: 'Milyen gyakran' }, value: { en: 'Twice a week', hu: 'Heti kétszer' } },
      { label: { en: 'From', hu: 'Mikortól' }, value: { en: 'March', hu: 'Március' } },
    ],
    did: [
      { en: 'Saved the enquiry', hu: 'Rögzítette a megkeresést' },
      { en: 'Told Anna it arrived', hu: 'Visszajelzett Annának' },
      { en: 'Drafted a quote', hu: 'Elkészítette az ajánlat vázlatát' },
    ],
    approve: { en: 'Send this quote to Anna?', hu: 'Mehet az ajánlat Annának?' },
  },
  {
    id: 'invoice',
    name: { en: 'An invoice lands in the inbox', hu: 'Számla érkezik a postafiókba' },
    source: { en: 'PDF attachment, 09:25', hu: 'PDF-melléklet, 09:25' },
    arrived: { en: 'Invoice from Minta Papír for office paper', hu: 'A Minta Papír számlája irodai papírról' },
    read: [
      { label: { en: 'Supplier', hu: 'Szállító' }, value: { en: 'Minta Papír', hu: 'Minta Papír' } },
      { label: { en: 'Amount', hu: 'Összeg' }, value: { en: '48,900 Ft', hu: '48 900 Ft' } },
      { label: { en: 'Due', hu: 'Határidő' }, value: { en: '15 March', hu: 'március 15.' } },
    ],
    did: [
      { en: 'Checked it against the order', hu: 'Összevetette a megrendeléssel' },
      { en: 'Entered the figures', hu: 'Rögzítette az adatokat' },
      { en: 'Filed the PDF', hu: 'A helyére tette a PDF-et' },
    ],
    approve: { en: 'Pay this by 15 March?', hu: 'Fizethető március 15-ig?' },
  },
  {
    id: 'monday',
    name: { en: 'It is Monday morning', hu: 'Hétfő reggel van' },
    source: { en: 'Monday, 07:30', hu: 'Hétfő, 07:30' },
    arrived: { en: 'Last week’s orders, bookings and messages', hu: 'A múlt heti rendelések, foglalások és üzenetek' },
    read: [
      { label: { en: 'New orders', hu: 'Új rendelés' }, value: { en: '14', hu: '14' } },
      { label: { en: 'Cancelled bookings', hu: 'Lemondott foglalás' }, value: { en: '2', hu: '2' } },
      { label: { en: 'Quotes without a reply', hu: 'Válasz nélküli ajánlat' }, value: { en: '3', hu: '3' } },
    ],
    did: [
      { en: 'Wrote a one-page summary', hu: 'Egyoldalas összefoglalót írt' },
      { en: 'Reopened two free times', hu: 'Felszabadított két időpontot' },
      { en: 'Drafted three reminders', hu: 'Megírt három emlékeztetőt' },
    ],
    approve: { en: 'Send the three reminders?', hu: 'Mehet a három emlékeztető?' },
  },
];
