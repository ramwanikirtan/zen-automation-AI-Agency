import type { HomeContent } from "./home";

// The Hungarian home page. NATIVE REVIEW NEEDED: every text in this file.
// "npm run hungarian" lists it next to the English for the reviewer.

export const homeHu: HomeContent = {
  language: "hu",
  brand: "Zen Automation",
  skip: "Ugrás a tartalomra",
  nav: {
    label: "Főmenü",
    menu: "Menü",
    cta: "Ingyenes felmérés",
    ctaShort: "Felmérés",
    links: [
      { href: "#morning", label: "Így segít" },
      { href: "#services", label: "Szolgáltatások" },
      { href: "#process", label: "Folyamat" },
      { href: "#people", label: "Csapat" },
      { href: "#questions", label: "Kérdések" },
    ],
  },
  hero: {
    title: "Ébredjen kész munkára.",
    text: "AI-ügynököket építünk, amelyek válaszolnak az ügyfeleknek, iktatják a számlákat, megtöltik a naptárát és utánajárnak az ajánlatoknak, a már használt eszközeiben.",
    primary: "Ingyenes felmérést kérek",
    secondary: "Egy éjszaka munkája",
    onShift: "Az ügynökök dolgoznak",
    finishedOne: "feladat kész",
    finishedMany: "feladat kész",
    sample: "Példaéjszaka mintaadatokkal",
    jobs: [
      { at: 0.1, title: "Megkeresés megválaszolva", detail: "Irodatakarítás, 23:52", icon: "chat", colour: "--sky" },
      { at: 0.34, title: "Számla iktatva", detail: "Példa Kft., 02:14", icon: "file", colour: "--sand" },
      { at: 0.58, title: "Üres időpont betöltve", detail: "Csütörtök 09:30", icon: "calendar", colour: "--sun" },
      { at: 0.8, title: "Heti riport kész", detail: "Elküldve 06:05-kor", icon: "chart", colour: "--sky" },
    ],
  },
  tools: {
    label: "Összeköthető eszközök",
    title: "Azzal működik, amit már használ",
    list: [
      { name: "Gmail", icon: "gmail" },
      { name: "Google Naptár", icon: "googleCalendar" },
      { name: "WhatsApp", icon: "whatsapp" },
      { name: "HubSpot", icon: "hubspot" },
      { name: "Notion", icon: "notion" },
      { name: "Shopify", icon: "shopify" },
      { name: "Stripe", icon: "stripe" },
      { name: "Számlázz.hu" },
      { name: "Billingo" },
    ],
  },
  morning: {
    title: "A reggele egy már elvégzett listával indul.",
    text: "Az ügynökök elvégzik a rutinfeladatokat, és megállnak, ha Önnek kell döntenie. Válasszon egy feladatot, és nézze meg, mi érkezett, és mit tett vele az ügynök.",
    when: "Kedd, 06:30",
    summary: "5 feladat kész, 1 Önre vár",
    summaryDone: "6 feladat kész, semmi sem vár",
    listLabel: "Az éjszaka feladatai",
    needsYou: "Önre vár",
    done: "Kész",
    didTitle: "Amit az ügynök elvégzett",
    nothingLeft: "Itt már nincs teendője.",
    jobs: [
      {
        time: "23:52",
        name: "Takarítási megkeresés",
        status: "Ajánlat előkészítve",
        headline: "Egy új ügyfél 23:52-kor árat kért",
        from: "Minta Anna e-mailje",
        source: {
          lines: [
            "Jó napot! Márciustól heti kétszer kellene takarítani az irodánkat. Körülbelül 180 négyzetméter.",
            "Mennyibe kerülne?",
            "Anna",
          ],
        },
        did: [
          "Rögzítette Annát és a kérését a CRM-ben",
          "Megírta neki, hogy az üzenet megérkezett, és mikorra várhat árat",
          "Ajánlatot írt az Ön árlistája alapján: havi 165 000 Ft",
        ],
        decision: {
          stopped: "Itt megállt, mert az árakról Ön dönt",
          question: "Mehet az ajánlat Annának?",
          later: "Később döntök",
          approve: "Jóváhagyom, mehet",
          approvedStatus: "Ajánlat elküldve",
          approvedStep: "A jóváhagyása után elküldte az ajánlatot",
          approvedNote: "Az ajánlat elment. Ha Anna nem válaszol, az ügynök pénteken emlékezteti.",
        },
      },
      {
        time: "01:20",
        name: "Rendelési kérdések",
        status: "Négy megválaszolva",
        headline: "Négy webáruházi vásárló kérdezte, hol a csomagja",
        from: "Weboldali chat",
        source: {
          lines: [
            "„Feladták már a rendelésemet?”",
            "„Mikor érkezik meg?”",
            "„Megkaphatom újra a nyomkövető linket?”",
            "„Megérkezett a fizetésem?”",
          ],
        },
        did: [
          "Megkereste mind a négy rendelést a webáruházban",
          "Mindenkinek elküldte a rendelés állapotát és a nyomkövető linket",
          "Panasz nem volt, így senkit sem ébresztett fel",
        ],
      },
      {
        time: "02:14",
        name: "Beszállítói számla",
        status: "Iktatva és egyeztetve",
        headline: "Számla érkezett a postafiókba, és már iktatva is van",
        from: "PDF-melléklet, INV-2041",
        source: {
          rows: [
            ["Szállító", "Példa Kft."],
            ["Kelt", "december 30."],
            ["Határidő", "január 14."],
            ["Nettó", "398 000 Ft"],
            ["Áfa 27%", "107 460 Ft"],
          ],
          total: ["Összesen", "505 460 Ft"],
        },
        did: [
          "Kiolvasta a szállítót, a dátumokat, az áfát és a végösszeget",
          "Összevetette a decemberi megrendeléssel",
          "Felvette a csütörtöki utalási listára",
        ],
      },
      {
        time: "04:30",
        name: "Lemondott időpont",
        status: "Újra betöltve",
        headline: "Csütörtök 09:30 felszabadult, és már újra foglalt",
        from: "Egy ügyfél SMS-e",
        source: { lines: ["Elnézést, a csütörtök reggel nem jó. Lehetne jövő héten?"] },
        did: [
          "Áttette az ügyfelet jövő kedd 10:00-ra",
          "Felajánlotta a csütörtök 09:30-at a várólistának",
          "Lefoglalta az első jelentkezőnek, és frissítette a naptárát",
        ],
      },
      {
        time: "05:10",
        name: "Válasz nélküli ajánlatok",
        status: "Két emlékeztető elküldve",
        headline: "Két ügyfél még nem válaszolt az ajánlatára",
        from: "Értékesítési lista",
        source: {
          rows: [
            ["Tetőjavítás", "6 napja nincs válasz"],
            ["Irodaköltöztetés", "4 napja nincs válasz"],
          ],
          rule: "Az Ön szabálya: emlékeztető 4 nap után, legfeljebb kétszer.",
        },
        did: [
          "Mindkét ügyfélnek rövid, barátságos emlékeztetőt írt",
          "Az Ön nevében, 08:00-ra időzítve elküldte",
          "Amint válaszolnak, abbahagyja",
        ],
      },
      {
        time: "06:05",
        name: "Heti riport",
        status: "Elolvasható",
        headline: "A múlt hét három mondatban",
        from: "CRM, naptár és számlázó",
        source: {
          lines: [
            "81 megkeresés érkezett, a legtöbb csütörtökön.",
            "Mindegyik még aznap választ kapott.",
            "Öt ajánlat még nyitott. A legnagyobb az irodaköltöztetés.",
          ],
        },
        did: [
          "Három eszközből összegyűjtötte a számokat",
          "Összehasonlította az előző héttel",
          "Megírta az összefoglalót, és elküldte Önnek",
        ],
      },
    ],
  },
  services: {
    title: "Tíz feladat, amelyet ügynökeink levesznek a válláról.",
    text: "Kezdje eggyel. Ha az működik, jöhet a következő. A kis képernyők mintaadatokat mutatnak.",
    leads: {
      title: "AI-alapú érdeklődőkezelés és utánkövetés",
      text: "Minden megkeresést rögzít, megválaszol és utánkövet, amíg az ügyfél nem dönt.",
      channels: ["Weboldal", "WhatsApp", "E-mail"],
      name: "Szalai Nóra",
      request: "Konyhafelújítás, Győr",
      steps: [
        ["Ma", "Válasz és ajánlat elküldve"],
        ["3. nap", "Barátságos emlékeztető"],
        ["5. nap", "Igent mondott"],
      ],
    },
    booking: {
      title: "AI-alapú időpontfoglalás és naptárkezelés",
      text: "Az ügyfél időpontot választ. A visszaigazolás és az emlékeztető magától kimegy.",
      days: ["H", "K", "Sze", "Cs", "P"],
      newTime: "09:30",
    },
    crm: {
      title: "CRM és értékesítési folyamatok automatizálása",
      text: "Minden érdeklődő egy helyen van, és mindig látszik a következő lépés.",
      newColumn: "Új",
      quotedColumn: "Ajánlat",
      wonColumn: "Megnyert",
      moving: ["Irodaköltözés", "Hívás ma"],
      waiting: ["Burkolás", "Válasz elküldve"],
      quoted: ["Tetőjavítás", "Emlékeztető: P"],
      won: ["Kerti fal", "Kezdés: jan. 12."],
    },
    support: {
      title: "AI-ügyfélszolgálat és weboldali chatbotok",
      text: "A gyakori kérdésekre bármikor válaszol, a többit embernek adja át.",
      question: "Üdv! Módosíthatom még a rendelésem címét?",
      answer: "Igen, még nem adtuk fel. Mi az új cím?",
      complaint: "A múltkori bögrék közül pedig az egyik törötten érkezett…",
      personInitial: "D",
      passed: "Átadva Dórának a teljes beszélgetéssel",
      passedNote: "A panasz mindig emberhez kerül",
    },
    reviews: {
      title: "AI-alapú értékelés- és hírnévkezelés",
      text: "A megfelelő pillanatban kér értékelést, és szól, ha új érkezik.",
      question: "Elégedett volt velünk, Anna?",
      note: "Egy érintés, és megnyílik a Google-oldala",
    },
    email: {
      title: "E-mailek és adminisztráció AI-automatizálása",
      text: "Rendezi a postafiókot, válaszokat fogalmaz, és elvégzi a rutinadminisztrációt.",
      mails: [
        { subject: "Mikor érkezik?", status: "Válasz előkészítve", tag: "Ügyfél", colour: "var(--sky)" },
        { subject: "Decemberi kivonat", status: "Mappába mentve", tag: "Pénzügy", colour: "var(--sand)" },
        { subject: "50% kedvezmény tonerre", status: "Archiválva", tag: "Hírlevél", colour: "#e2dee7" },
        { subject: "Szerződéses kérdés", status: "Önre vár", tag: "Döntés kell", colour: "var(--sun)" },
      ],
    },
    documents: {
      title: "AI-alapú dokumentum- és számlafeldolgozás",
      text: "Beolvassa a PDF-eket és a számlákat, az adatokat pedig a helyükre teszi.",
      fields: [
        ["Szállító", "Példa Kft."],
        ["Összesen", "505 460 Ft"],
        ["Határidő", "január 14."],
      ],
    },
    reporting: {
      title: "AI-alapú üzleti elemzés és automatikus riportok",
      text: "A legfontosabb számai minden héten összegyűjtve és érthetően elmagyarázva.",
      finding: "A legtöbb megkeresés csütörtökön érkezett: 81-ből 22.",
      days: [
        { day: "H", value: 14 },
        { day: "K", value: 18 },
        { day: "Sze", value: 11 },
        { day: "Cs", value: 22 },
        { day: "P", value: 16 },
      ],
    },
    voice: {
      title: "AI-hangasszisztensek és virtuális recepciósok",
      text: "Fogadja a hívásokat, felveszi az adatokat, és időpontot foglal.",
      quote: "„Csütörtökön fél tíz szabad. Beírhatom Önt erre az időpontra?”",
      booked: "Lefoglalva, amíg Ön dolgozott",
      time: "Cs 09:30",
    },
    custom: {
      title: "Egyedi AI-megoldások és üzleti automatizálási rendszerek",
      text: "Arra a feladatra, amely egyik csomagba sem fér bele. Például egy webáruház, amely minden éjjel ellenőrzi a beszállítói árakat:",
      steps: [
        "Megérkezik a beszállítói lista",
        "Összeveti a webáruházával",
        "Három ár változott",
        "Ön jóváhagyja",
        "A webáruház frissül",
      ],
    },
  },
  process: {
    title: "Először egy kis feladat. Aztán jöhet a többi.",
    steps: [
      {
        name: "Felmérés",
        text: "Megnézzük, mire megy el az ideje, és kiválasztjuk, mit érdemes először megoldani.",
        result: "Egyoldalas választ kap, ingyen",
      },
      {
        name: "Terv",
        text: "Leírjuk, mit fog tenni az ügynök, mit nem tehet meg, és mennyibe kerül.",
        result: "Fix árat és határidőt kap",
      },
      {
        name: "Megvalósítás",
        text: "Összekötjük az eszközeivel, és valódi példákon teszteljük a csapatával.",
        result: "Már kipróbált ügynököt kap",
      },
      {
        name: "Gondozás",
        text: "Figyeljük a működését, javítjuk, ami változik, és javaslatot teszünk a következő feladatra.",
        result: "Van kit felhívnia",
      },
    ],
  },
  team: {
    title: "Azokkal beszél, akik megépítik.",
    photoToCome: "A fotó hamarosan",
    members: [
      {
        name: "Kirtan Ramwani",
        role: "Ügyvezető és alapító · Informatikus diplomás · AI-automatizálási tervező",
        quote: "„Azért indítottuk a Zen Automationt, mert a jó csapatok estéit nem viheti el az ismétlődő adminisztráció. Informatikus diplomásként olyan megbízható AI-ügynököket építünk, amelyek csendben elvégzik a rutinmunkát a már használt eszközeiben.”",
        photo: "/team/kirtan-ramwani-v2.jpg",
      },
      {
        name: "Umer Shehzad",
        role: "Társalapító · Informatikus diplomás · AI- és munkafolyamat-automatizálási szakértő",
        quote: "„A jó automatizálás nyugodt működést ad: gyors válaszokat, tiszta integrációkat és világos emberi átadást, így semmi sem csúszik el.”",
        photo: "/team/umer-shehzad.jpg",
      },
      {
        name: "Munkafolyamat- és API-mérnökség",
        role: "Informatika és rendszerek · CRM-, naptár-, számlázó- és webhook-integrációk",
      },
      {
        name: "Beszélgető AI és hangügynökök",
        role: "AI-megoldástervezés · Kétnyelvű EN/HU chatbotok, korlátok és hangasszisztensek",
      },
      {
        name: "Ügyfélbevezetés és támogatás",
        role: "Megvalósítás és gondozás · Ingyenes felmérés, tesztelés és folyamatos felügyelet",
      },
    ],
  },
  faq: {
    title: "Mielőtt megkérdezné.",
    items: [
      {
        question: "Mennyibe kerül?",
        answer: "Az ingyenes felmérés után írásban fix árat kap. Ha az automatizálás Önnek nem érné meg, azt is megmondjuk.",
      },
      {
        question: "Le kell cserélnünk az eszközeinket?",
        answer:
          "Általában nem. A meglévő naptárához, postafiókjához, CRM-jéhez és számlázójához csatlakozunk, és időben szólunk, ha valami nem köthető össze.",
      },
      {
        question: "Mi történik, ha az AI bizonytalan?",
        answer: "Megáll, és megkérdezi Önt. Közösen döntjük el, mely feladatokat fejezheti be egyedül, és melyekhez kell mindig ember.",
      },
      {
        question: "Mennyi ideig tart egy első projekt?",
        answer: "A feladattól és az érintett eszközöktől függ. Az írásos tervben már szerepel a határidő, mielőtt bármire igent mondana.",
      },
      {
        question: "Hol tároljuk az adatokat?",
        answer: "A tervben felsorolunk minden szolgáltatást, amely az adataihoz hozzáférne, így még az építés előtt jóváhagyhatja.",
      },
      {
        question: "Mit épít valójában egy AI-automatizálási ügynökség?",
        answer:
          "Gyakorlatias munkafolyamatokat és AI-ügynököket építünk az ismétlődő feladatokra – érdeklődők megválaszolása, időpontfoglalás, CRM-frissítés, ügyfélszolgálat, értékelések, e-mailek, számlák, riportok és egyedi folyamatok –, hogy a csapata kevesebb időt töltsön adminisztrációval.",
      },
      {
        question: "Kell műszaki csapat a működtetéshez?",
        answer:
          "Nem. Mindent beállítunk, együtt leteszteljük, és egyszerű, érthető kezelést adunk át. Ha változnak a folyamatai vagy az eszközei, együtt módosítjuk.",
      },
      {
        question: "Nem lesz robotikus az AI, és nem hibázik az ügyfelekkel?",
        answer:
          "Élesítés előtt Ön hagyja jóvá a hangnemet, a szabályokat és azokat az adatokat, amelyekből válaszolhat. Az ajánlatok, panaszok és kivételek mindig megállnak egy embernél.",
      },
      {
        question: "Elkezdhetjük egyetlen kis automatizálással is?",
        answer:
          "Igen. A legtöbb csapat egyetlen visszatérő, időrabló feladattal kezd, meggyőződik róla, hogy jól működik, és csak ott bővít, ahol valóban megéri.",
      },
      {
        question: "Tudnak az automatizálások angolul és magyarul is működni?",
        answer:
          "Igen. A válaszok, chatasszisztensek, emlékeztetők és utánkövetések angolul, magyarul vagy mindkét nyelven is működhetnek, az ügyfél nyelvéhez igazodva.",
      },
      {
        question: "Vannak hosszú távú szerződések vagy kötöttségek?",
        answer:
          "Nincsenek. Minden projekt írásos tervvel és fix árral indul, a fiókjai, az adatai és a folyamatai pedig Önnél maradnak.",
      },
    ],
  },
  contact: {
    email: "ramwanikirtan@gmail.com",
    whatsappUrl: "https://wa.me/36705342407",
    whatsappLabel: "WhatsApp +36 70 534 2407",
    title: "Mi legyen kész holnapra?",
    text: "Meséljen egy feladatról, amely elviszi a hetét. Ingyen megnézzük, és őszintén megmondjuk, el tudja-e végezni egy ügynök.",
    form: {
      about: "Miről van szó?",
      project: "Projektet indítanék",
      question: "Kérdésem van",
      name: "Név",
      email: "Céges e-mail-cím",
      company: "Cég",
      message: "Melyik feladat viszi el a hetét?",
      submit: "Üzenet küldése",
      sending: "Küldés",
      note: "Az adatait csak arra használjuk, hogy válaszoljunk Önnek.",
      results: {
        sent: "Az üzenete megérkezett. E-mailben válaszolunk.",
        invalid: "Kérjük, ellenőrizze a nevét, az e-mail-címét és az üzenetét, majd küldje el újra.",
        tooMany: "Rövid idő alatt több üzenetet küldött. Kérjük, próbálja újra egy óra múlva, vagy írjon a ramwanikirtan@gmail.com címre.",
        error: "Az üzenetét nem sikerült elküldeni. Kérjük, próbálja újra, vagy írjon a ramwanikirtan@gmail.com címre.",
      },
    },
  },
  footer: {
    links: [
      { href: "#services", label: "Szolgáltatások" },
      { href: "#process", label: "Folyamat" },
      { href: "#people", label: "Csapat" },
      { href: "#questions", label: "Kérdések" },
      { href: "#contact", label: "Kapcsolat" },
    ],
    legal: "© 2026 Zen Automation, Magyarország",
  },
};
