import type { Text } from "./site";

// DRAFT: legal text, to be reviewed by a lawyer before launch. NATIVE REVIEW NEEDED: every Hungarian text.
// It describes what the website really does. Change it whenever a service or a stored detail changes.

export const privacyPage = {
  headline: { en: "Privacy, in plain words.", hu: "Adatvédelem érthetően." },
  text: {
    en: "What this website stores, what happens when you message us, and what you can ask us to do about it.",
    hu: "Mit tárol ez a weboldal, mi történik, amikor üzen nekünk, és mit kérhet tőlünk az adataival kapcsolatban.",
  },
  draftTitle: { en: "Draft", hu: "Tervezet" },
  draft: {
    en: "The registered name, address and registration number will be added here once registration is complete. The text will be reviewed before the site launches.",
    hu: "A bejegyzett nevet, a székhelyet és a nyilvántartási számot a regisztráció után tesszük ide. A szöveget az oldal indulása előtt átnézzük.",
  },
  updated: { en: "Last updated: 28 December 2026", hu: "Utolsó frissítés: 2026. december 28." },
} satisfies Record<string, Text>;

/** A nested list is shown as bullet points. */
export const privacySections: { title: Text; body: (Text | Text[])[] }[] = [
  {
    title: { en: "Who we are", hu: "Kik vagyunk" },
    body: [
      {
        en: "Zen Automation is a small AI automation studio based in Hungary. For the purposes of data protection law, Zen Automation is the data controller for the information described on this page. You can reach us by email at ramwanikirtan@gmail.com or on WhatsApp at +36 70 534 2407.",
        hu: "A Zen Automation kis magyarországi AI-automatizálási stúdió. Az adatvédelmi jog szempontjából a Zen Automation az ezen az oldalon leírt adatok adatkezelője. Elérhet minket e-mailben a ramwanikirtan@gmail.com címen vagy WhatsAppon a +36 70 534 2407 számon.",
      },
    ],
  },
  {
    title: { en: "When you only visit", hu: "Ha csak látogatóként jár itt" },
    body: [
      {
        en: "The website has no analytics, advertising or tracking, and it sets no cookies for visitors. Fonts and pictures come from this website itself. Only our own team has accounts, and a login cookie is set only when one of us signs in.",
        hu: "A weboldalon nincs analitika, hirdetés vagy követés, és a látogatóknál nem helyez el sütit. A betűtípusokat és a képeket maga az oldal szolgálja ki. Fiókja csak a saját csapatunknak van, és bejelentkezési süti csak akkor jön létre, amikor közülünk valaki belép.",
      },
      {
        en: "To show you a page, our hosting provider has to process technical data such as your IP address, the page you asked for and the time.",
        hu: "Ahhoz, hogy egy oldalt megjelenítsen, a tárhelyszolgáltatónknak technikai adatokat kell kezelnie, például az IP-címét, a kért oldalt és az időpontot.",
      },
    ],
  },
  {
    title: { en: "When you write to us", hu: "Amikor ír nekünk" },
    body: [
      { en: "The contact form saves:", hu: "A kapcsolatfelvételi űrlap ezeket menti el:" },
      [
        { en: "your name and email address;", hu: "a nevét és az e-mail-címét;" },
        { en: "your company, if you give it;", hu: "a cégét, ha megadja;" },
        { en: "your message, and whether it is about a project or a question;", hu: "az üzenetét, és azt, hogy projektről vagy kérdésről szól-e;" },
        { en: "the language of the page and the time you sent it.", hu: "az oldal nyelvét és a küldés időpontját." },
      ],
      {
        en: "We may add our own notes, such as what we agreed with you. If you write by email or WhatsApp instead, we receive your address or phone number and your message.",
        hu: "Saját jegyzeteket is hozzáfűzhetünk, például arról, miben állapodtunk meg. Ha inkább e-mailben vagy WhatsAppon ír, az e-mail-címét vagy telefonszámát és az üzenetét kapjuk meg.",
      },
      {
        en: "We use this only to answer you, to understand whether our services fit and to prepare a possible quote. You will get one automatic email that confirms your message arrived. We do not add you to a newsletter and we do not sell your details.",
        hu: "Ezeket csak arra használjuk, hogy válaszoljunk, megértsük, illenek-e Önhöz a szolgáltatásaink, és szükség esetén ajánlatot készítsünk. Egy automatikus e-mailt kap arról, hogy az üzenete megérkezett. Nem tesszük fel hírlevélre, és nem adjuk el az adatait.",
      },
      {
        en: "To stop spam, we count how often the form is used. For this we turn your IP address and email address into a code that we cannot read back. A code counts for one hour and is deleted the next time someone uses the form or the chat after that.",
        hu: "A spam ellen számoljuk, milyen gyakran használják az űrlapot. Ehhez az IP-címét és az e-mail-címét olyan kóddá alakítjuk, amelyet nem tudunk visszafejteni. A kód egy óráig érvényes, és az űrlap vagy a csevegés ezt követő első használatakor törlődik.",
      },
    ],
  },
  {
    title: { en: "When you chat with our AI", hu: "Amikor az AI-asszisztensünkkel cseveg" },
    body: [
      {
        en: "The chat is answered by an AI, not by a person. Your questions and the earlier messages of the same chat are sent to the company that runs the AI model, listed below, only to write the answer. Please do not write private details in the chat.",
        hu: "A csevegésben AI válaszol, nem ember. A kérdéseit és ugyanannak a csevegésnek a korábbi üzeneteit elküldjük az AI-modellt működtető, lent felsorolt cégnek, kizárólag azért, hogy elkészüljön a válasz. Kérjük, ne írjon személyes adatokat a csevegésbe.",
      },
      {
        en: "We do not store the chat. It stays in your browser tab until you close the tab. We save it only if you ask for a person, fill in your name and email address and tick the box that you agree. You can take that consent back at any time by writing to us, and we will delete the chat and your details.",
        hu: "A csevegést nem tároljuk. A böngészőlapján marad, amíg be nem zárja a lapot. Csak akkor mentjük el, ha munkatársunkkal szeretne beszélni, megadja a nevét és az e-mail-címét, és bejelöli, hogy hozzájárul. A hozzájárulását bármikor visszavonhatja, ha ír nekünk, és akkor töröljük a csevegést és az adatait.",
      },
      {
        en: "To limit the number of questions, we count them with the same kind of code as for the form. This code counts for one day.",
        hu: "A kérdések számát ugyanolyan kóddal korlátozzuk, mint az űrlapnál. Ez a kód egy napig érvényes.",
      },
    ],
  },
  {
    title: { en: "Why we are allowed to", hu: "Milyen alapon tesszük" },
    body: [
      {
        en: "Under the GDPR, our legal basis is taking steps at your request before a contract (Article 6(1)(b)), and our legitimate interest in answering business enquiries and keeping the website safe (Article 6(1)(f)). We answer your chat questions on the same basis. When you send us a chat with your details, we rely on your consent (Article 6(1)(a)).",
        hu: "A GDPR szerint jogalapunk a szerződéskötést megelőző, az Ön kérésére tett lépések megtétele (6. cikk (1) bekezdés b) pont), valamint az üzleti megkeresések megválaszolásához és a weboldal biztonságához fűződő jogos érdekünk (6. cikk (1) bekezdés f) pont). A csevegésben feltett kérdéseire ugyanezen az alapon válaszolunk. Amikor a csevegést az adataival együtt elküldi nekünk, az Ön hozzájárulása a jogalap (6. cikk (1) bekezdés a) pont).",
      },
    ],
  },
  {
    title: { en: "Who else handles your data", hu: "Ki kezeli még az adatait" },
    body: [
      { en: "These companies work for us and process your data on our behalf:", hu: "Ezek a cégek nekünk dolgoznak, és a megbízásunkból kezelik az adatait:" },
      [
        { en: "Supabase stores the messages in a database in Ireland, in the European Union.", hu: "A Supabase egy írországi, vagyis európai uniós adatbázisban tárolja az üzeneteket." },
        { en: "Resend sends the emails: your message to us and the confirmation to you.", hu: "A Resend küldi az e-maileket: az Ön üzenetét nekünk és a visszaigazolást Önnek." },
        // Must name the company behind CHAT_MODEL. For "claude" that is Anthropic.
        { en: "Groq runs the AI model that answers the chat, in the United States. It may keep chat messages for up to 30 days to fix faults or investigate misuse.", hu: "A csevegésben válaszoló AI-modellt a Groq működteti az Egyesült Államokban. Hibaelhárításhoz vagy visszaélés kivizsgálásához legfeljebb 30 napig megőrizheti az üzeneteket." },
        { en: "Vercel hosts the website.", hu: "A weboldalt a Vercel üzemelteti." },
        { en: "Google runs the Gmail inbox where we read your message.", hu: "A Google működteti azt a Gmail-postafiókot, ahol az üzenetét olvassuk." },
      ],
      {
        en: "If you contact us on WhatsApp, Meta handles your message under its own privacy rules.",
        hu: "Ha WhatsAppon keres minket, az üzenetét a Meta a saját adatvédelmi szabályai szerint kezeli.",
      },
      {
        en: "Some of these companies are based in the United States or can access data from outside the European Union. For this they rely on the EU-US Data Privacy Framework or on standard contractual clauses approved by the European Commission.",
        hu: "E cégek egy része az Egyesült Államokban működik, vagy az Európai Unión kívülről is hozzáférhet adatokhoz. Ehhez az EU–USA adatvédelmi keretre vagy az Európai Bizottság által jóváhagyott általános szerződési feltételekre támaszkodnak.",
      },
    ],
  },
  {
    title: { en: "How long we keep it", hu: "Mennyi ideig őrizzük meg" },
    body: [
      {
        en: "If no work follows from your message, we delete it and your contact details within 12 months. If we start working together, we keep what the project and our legal and accounting duties need, for as long as the law requires.",
        hu: "Ha az üzenetéből nem lesz közös munka, 12 hónapon belül töröljük az elérhetőségeivel együtt. Ha együtt kezdünk dolgozni, a projekthez és a jogi, számviteli kötelezettségeinkhez szükséges adatokat a jogszabályban előírt ideig őrizzük meg.",
      },
    ],
  },
  {
    title: { en: "Your rights", hu: "Az Ön jogai" },
    body: [
      { en: "You can ask us to:", hu: "Kérheti tőlünk, hogy:" },
      [
        { en: "tell you what data we hold about you, and give you a copy;", hu: "mondjuk el, milyen adatokat tárolunk Önről, és adjunk róluk másolatot;" },
        { en: "correct anything that is wrong;", hu: "javítsuk ki, ami hibás;" },
        { en: "delete your data;", hu: "töröljük az adatait;" },
        { en: "restrict how we use it, or stop using it because you object;", hu: "korlátozzuk az adatai kezelését, vagy tiltakozása esetén hagyjuk abba;" },
        { en: "send your data to you or to another company in a common file format.", hu: "adjuk át az adatait Önnek vagy egy másik cégnek elterjedt fájlformátumban." },
      ],
      {
        en: "Write to ramwanikirtan@gmail.com and we will answer within one month. No decision about you is made by a computer alone.",
        hu: "Írjon a ramwanikirtan@gmail.com címre, és egy hónapon belül válaszolunk. Önről soha nem hoz döntést kizárólag számítógép.",
      },
      {
        en: "If you are not happy with our answer, you can complain to the Hungarian National Authority for Data Protection and Freedom of Information (NAIH, 1055 Budapest, Falk Miksa utca 9-11, naih.hu) or to the authority where you live. You can also go to court.",
        hu: "Ha nem elégedett a válaszunkkal, panaszt tehet a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, 1055 Budapest, Falk Miksa utca 9-11., naih.hu) vagy a lakóhelye szerinti hatóságnál. Bírósághoz is fordulhat.",
      },
    ],
  },
  {
    title: { en: "Changes to this notice", hu: "A tájékoztató módosításai" },
    body: [
      {
        en: "When something changes, for example when the business is registered or we use a new service, we update this page and its date.",
        hu: "Ha valami változik, például bejegyzik a vállalkozást, vagy új szolgáltatást használunk, frissítjük ezt az oldalt és a dátumát.",
      },
    ],
  },
];
