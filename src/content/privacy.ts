import type { Text } from '../lib/i18n';

// DRAFT: legal text, to be reviewed before launch. Ported from the old privacy.html.
// The paragraph about a stored language choice was left out, because this site stores nothing.
// Hungarian copy: NATIVE REVIEW NEEDED.

export const privacy = {
  title: { en: "Privacy, in plain words.", hu: "Adatvédelem érthetően." },
  intro: { en: "What this website stores, what happens when you message us, and what you can ask us to do about it.", hu: "Mit tárol ez a weboldal, mi történik, amikor üzen nekünk, és mit kérhet tőlünk az adataival kapcsolatban." },
  badge: { en: 'Draft', hu: 'Tervezet' },
  draft: { en: "This is a draft privacy notice. The business details (registered name, address, registration number) will be added here once registration is complete. The text will be reviewed before the site launches.", hu: "Ez adatvédelmi tájékoztató tervezet. A vállalkozás adatait (bejegyzett név, székhely, nyilvántartási szám) a regisztráció után tesszük ide. A szöveget az oldal indulása előtt átnézzük." },
};

/** A nested list is shown as bullet points. */
export const privacySections: { title: Text; body: (Text | Text[])[] }[] = [
  {
    title: { en: "Who we are", hu: "Kik vagyunk" },
    body: [
      { en: "Zen Automation is a small AI automation studio serving small businesses, based in Hungary. For the purposes of data protection law, Zen Automation is the data controller for the information described on this page. You can reach us on WhatsApp at +36 70 534 2407 or by email at ramwanikirtan@gmail.com.", hu: "A Zen Automation kis AI-automatizálási stúdió, amely magyarországi kisvállalkozásoknak segít. Az adatvédelmi jog szempontjából a Zen Automation az ezen az oldalon leírt adatok adatkezelője. Elérhet minket WhatsAppon a +36 70 534 2407 számon vagy e-mailben a ramwanikirtan@gmail.com címen." },
    ],
  },
  {
    title: { en: "What this website stores", hu: "Mit tárol ez a weboldal" },
    body: [
      { en: "This website is static and deliberately simple. It has no user accounts, analytics, advertising or tracking cookies. The fonts are served from this website itself, not from a third-party font service.", hu: "Ez a weboldal statikus és szándékosan egyszerű. Nincs rajta felhasználói fiók, analitika, hirdetés vagy követő süti. A betűtípusokat maga az oldal szolgálja ki, nem külső betűtípus-szolgáltatás." },
    ],
  },
  {
    title: { en: "When you contact us", hu: "Amikor kapcsolatba lép velünk" },
    body: [
      { en: "When you write to us with the contact form, on WhatsApp or by email, we receive your email address or phone number, your name and company (if you share them) and whatever you choose to tell us about your business. We use this information only to answer your enquiry, understand whether our services fit, and prepare a possible quote.", hu: "Amikor az űrlapon, WhatsAppon vagy e-mailben ír nekünk, megkapjuk az e-mail-címét vagy telefonszámát, a nevét és a cégét (ha megadja) és mindazt, amit a vállalkozásáról elmond. Ezeket az adatokat kizárólag a megkeresése megválaszolására, a szolgáltatásunk illeszkedésének megértésére és esetleges ajánlat elkészítésére használjuk." },
      { en: "We do not add you to a newsletter, and we do not send marketing messages. We will not share your details with anyone else, except where a service provider needs them to deliver the service we agreed with you (for example, a messaging platform) or where the law requires it.", hu: "Nem tesszük fel hírlevélre, és nem küldünk marketingüzeneteket. Adatait nem adjuk ki másnak, kivéve, ha egy szolgáltató a megbeszélt szolgáltatás nyújtásához igényli (például egy üzenetküldő platform), vagy ha a jog erre kötelez minket." },
      { en: "Under the GDPR, our legal basis is taking steps at your request before entering into a contract, and our legitimate interest in answering business enquiries. If we ever need your consent for something, we will ask for it separately and clearly.", hu: "A GDPR szerint jogalapunk a szerződés megkötését megelőző, Ön által kért lépések megtétele, valamint az üzleti megkeresések megválaszolásához fűződő jogos érdekünk. Ha valamihez mégis az Ön hozzájárulására lenne szükség, külön és egyértelműen kérjük." },
    ],
  },
  {
    title: { en: "Where your message travels", hu: "Hová kerül az üzenete" },
    body: [
      { en: "The contact form, when it is switched on, is run by Web3Forms (web3forms.com). When you press send, your details go to Web3Forms, which forwards them to us by email.", hu: "A kapcsolatfelvételi űrlapot, amikor be van kapcsolva, a Web3Forms (web3forms.com) működteti. Küldéskor az adatai a Web3Formshoz kerülnek, amely e-mailben továbbítja őket nekünk." },
      { en: "The form is protected from spam by hCaptcha (hcaptcha.com). It loads only after you start the form, and it then receives technical data such as your IP address and may set cookies. The legal text for both services still needs review.", hu: "Az űrlapot a hCaptcha (hcaptcha.com) védi a spamtől. Csak akkor töltődik be, amikor elkezdi az űrlapot; ekkor technikai adatokat, például az IP-címét kapja meg, és sütiket helyezhet el. A két szolgáltatásra vonatkozó jogi szöveget még ellenőrizni kell." },
      { en: "The WhatsApp and email buttons open the app or mail service you already use. If you contact us on WhatsApp, your message passes through Meta’s WhatsApp service. If you email us, your message passes through Google’s Gmail service. Their own privacy rules apply to how they handle data.", hu: "A WhatsApp és e-mail gombok az Ön által használt alkalmazást vagy levelezőt nyitják meg. Ha WhatsAppon keres minket, üzenete a Meta WhatsApp-szolgáltatásán halad át. Ha e-mailt ír, üzenete a Google Gmail-szolgáltatásán halad át. Ezek kezelésére a saját adatvédelmi szabályaik vonatkoznak." },
    ],
  },
  {
    title: { en: "How long we keep it", hu: "Mennyi ideig őrizzük meg" },
    body: [
      { en: "If no work follows from your message, we delete the conversation and your contact details within 12 months. If we start working together, we keep the information needed for the project and for our legal and accounting duties, for as long as the law requires.", hu: "Ha az üzenetéből nem lesz munka, a beszélgetést és az elérhetőségeit 12 hónapon belül töröljük. Ha együtt kezdünk dolgozni, a projekthez és jogi, számviteli kötelezettségeinkhez szükséges adatokat a jog által előírt ideig őrizzük meg." },
    ],
  },
  {
    title: { en: "Your rights", hu: "Az Ön jogai" },
    body: [
      { en: "You can ask us to:", hu: "Kérheti tőlünk, hogy:" },
      [
        { en: "tell you what data we hold about you, and give you a copy;", hu: "mondjuk el, milyen adatokat tárolunk Önről, és adjunk másolatot;" },
        { en: "correct anything that is wrong;", hu: "javítsuk ki, ami hibás;" },
        { en: "delete your data;", hu: "töröljük az adatait;" },
        { en: "restrict or object to how we use it.", hu: "korlátozzuk vagy ellenezzük azok felhasználását." },
      ],
      { en: "To make a request, message us on WhatsApp or email ramwanikirtan@gmail.com. We will answer within one month. If you are not happy with our answer, you can complain to the Hungarian National Authority for Data Protection and Freedom of Information (NAIH, naih.hu) or to your local data protection authority.", hu: "Kérését WhatsAppon vagy a ramwanikirtan@gmail.com címen jelezheti. Egy hónapon belül válaszolunk. Ha nem elégedett a válaszunkkal, panaszt tehet a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH, naih.hu) vagy a lakóhelye szerinti adatvédelmi hatóságnál." },
    ],
  },
  {
    title: { en: "Changes to this notice", hu: "A tájékoztató módosításai" },
    body: [
      { en: "When something changes — for example, when the business is registered or we add a new tool — we will update this page and the date below. If the change is significant for you, we will make it clear on the page.", hu: "Ha valami változik – például bejegyzik a vállalkozást, vagy új eszközt használunk –, frissítjük ezt az oldalt és az alábbi dátumot. Ha a változás Önre nézve jelentős, egyértelműen jelezzük az oldalon." },
      { en: "Last updated: 27 December 2026", hu: "Utolsó frissítés: 2026. december 27." },
    ],
  },
];
