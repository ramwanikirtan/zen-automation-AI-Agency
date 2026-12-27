import type { Text } from '../lib/i18n';

// Hungarian copy: NATIVE REVIEW NEEDED.

export const form = {
  choose: { en: 'What is it about?', hu: 'Miről van szó?' },
  project: { en: 'Start a project', hu: 'Projektet indítanék' },
  question: { en: 'Ask a question', hu: 'Kérdésem van' },

  name: { en: 'Name', hu: 'Név' },
  email: { en: 'Email', hu: 'E-mail-cím' },
  company: { en: 'Company', hu: 'Cég' },
  phone: { en: 'Phone (optional)', hu: 'Telefon (nem kötelező)' },
  services: { en: 'Which service? Choose one or more.', hu: 'Melyik szolgáltatás? Többet is választhat.' },
  notSure: { en: 'Not sure', hu: 'Még nem tudom' },
  messageProject: { en: 'Which task would you like to hand over?', hu: 'Melyik feladatot adná át?' },
  messageQuestion: { en: 'Your question', hu: 'A kérdése' },

  sendProject: { en: 'Send project request', hu: 'Projektkérés küldése' },
  sendQuestion: { en: 'Send question', hu: 'Kérdés küldése' },
  sending: { en: 'Sending…', hu: 'Küldés…' },
  privacy: { en: 'How we use your details', hu: 'Hogyan kezeljük az adatait' },

  errorName: { en: 'Please tell us your name.', hu: 'Kérjük, adja meg a nevét.' },
  errorEmail: { en: 'Please enter an email address we can reply to, such as name@company.com.', hu: 'Kérjük, adjon meg egy e-mail-címet, amelyre válaszolhatunk, például nev@ceg.hu.' },
  errorCompany: { en: 'Please enter your company name.', hu: 'Kérjük, adja meg a cég nevét.' },
  errorServices: { en: 'Please choose a service, or “Not sure”.', hu: 'Kérjük, válasszon szolgáltatást, vagy jelölje be: „Még nem tudom”.' },
  errorMessage: { en: 'Please write a short message.', hu: 'Kérjük, írjon egy rövid üzenetet.' },
  errorCaptcha: { en: 'Please confirm that you are a person.', hu: 'Kérjük, igazolja, hogy Ön nem robot.' },
  captchaBlocked: {
    en: 'The spam check did not load, so the form cannot be sent. Your text is still here.',
    hu: 'A spamvédelem nem töltődött be, ezért az űrlap nem küldhető el. A szövege megmaradt.',
  },

  /** {email} is replaced by the address the visitor typed. */
  success: { en: 'Thank you. We have your message and will reply to {email}.', hu: 'Köszönjük. Megkaptuk az üzenetét, és erre a címre válaszolunk: {email}.' },
  successNext: { en: 'What happens next', hu: 'Mi történik ezután' },
  failure: { en: 'Your message was not sent. Your text is still here.', hu: 'Az üzenetét nem sikerült elküldeni. A szövege megmaradt.' },
  unconfirmed: {
    en: 'We could not confirm that your message arrived. Your text is still here.',
    hu: 'Nem tudtuk megerősíteni, hogy az üzenete megérkezett. A szövege megmaradt.',
  },
  failureEmail: { en: 'Send it by email instead', hu: 'Elküldöm e-mailben' },

  off: {
    en: 'This form is not switched on yet. Please write to us on WhatsApp or by email.',
    hu: 'Ez az űrlap még nem működik. Kérjük, írjon nekünk WhatsAppon vagy e-mailben.',
  },
  preview: {
    en: 'Local preview: the form has no key, so nothing can be sent.',
    hu: 'Helyi előnézet: az űrlaphoz nincs kulcs, ezért semmi sem küldhető el.',
  },
  noScript: {
    en: 'The form needs JavaScript. Please write to us on WhatsApp or by email.',
    hu: 'Az űrlaphoz JavaScript szükséges. Kérjük, írjon nekünk WhatsAppon vagy e-mailben.',
  },
} satisfies Record<string, Text>;

export const faqTitle: Text = { en: 'Before you write', hu: 'Mielőtt írna' };

/** An entry that is still a placeholder is left out of the live site. */
export const faq: { question: Text; answer: Text; isPlaceholder?: boolean }[] = [
  {
    isPlaceholder: true,
    question: { en: 'How long does a first project take?', hu: 'Mennyi ideig tart egy első projekt?' },
    answer: { en: '[Add the usual length once the first pilot projects are done.]', hu: '[Ide kerül a szokásos időtartam, ha elkészültek az első kísérleti projektek.]' },
  },
  {
    question: { en: 'Do we have to change our tools?', hu: 'Le kell cserélnünk az eszközeinket?' },
    answer: {
      en: 'We start with the tools you already use where possible. If a new one would help, we tell you why and what it costs before you decide.',
      hu: 'Lehetőség szerint a már használt eszközeivel kezdünk. Ha egy új segítene, elmondjuk, miért, és mennyibe kerül, még mielőtt döntene.',
    },
  },
  {
    question: { en: 'What happens when the AI is unsure?', hu: 'Mi történik, ha az AI bizonytalan?' },
    answer: {
      en: 'It stops and passes the case to a person. Together we agree which cases always go to your team.',
      hu: 'Megáll, és átadja az ügyet egy embernek. Közösen döntjük el, mi kerüljön mindig a csapatához.',
    },
  },
  {
    isPlaceholder: true,
    question: { en: 'Where is our data stored?', hu: 'Hol tároljuk az adatokat?' },
    answer: { en: '[Add the providers and the country once they are chosen.]', hu: '[Ide kerülnek a szolgáltatók és az ország, ha eldőlt.]' },
  },
  {
    question: { en: 'What does it cost?', hu: 'Mennyibe kerül?' },
    answer: {
      en: 'We do not publish prices yet. The price is fixed for the agreed scope, in writing, before any work begins.',
      hu: 'Egyelőre nem teszünk közzé árakat. Az ár a munka megkezdése előtt, írásban rögzítve, a hatókörhöz igazodik.',
    },
  },
];

export const contactPage = {
  title: { en: 'Contact', hu: 'Kapcsolat' },
} satisfies Record<string, Text>;

export const thanksPage = {
  title: { en: 'Thank you', hu: 'Köszönjük' },
  headline: { en: 'Thank you for writing.', hu: 'Köszönjük, hogy írt.' },
  text: {
    en: 'If you saw the confirmation, your message is with us. If you are not sure, write to us on WhatsApp or by email.',
    hu: 'Ha látta a visszaigazolást, az üzenete megérkezett hozzánk. Ha nem biztos benne, írjon WhatsAppon vagy e-mailben.',
  },
  home: { en: 'Back to the home page', hu: 'Vissza a főoldalra' },
} satisfies Record<string, Text>;

export const notFound = {
  headline: { en: 'This line leads nowhere.', hu: 'Ez a vonal sehová sem vezet.' },
  text: { en: 'The page has moved or never existed.', hu: 'Az oldal elköltözött, vagy soha nem létezett.' },
  home: { en: 'Go to the home page', hu: 'Tovább a főoldalra' },
} satisfies Record<string, Text>;

export const moved = {
  title: { en: 'This page has moved.', hu: 'Ez az oldal elköltözött.' },
  link: { en: 'Go to the new page', hu: 'Tovább az új oldalra' },
} satisfies Record<string, Text>;
