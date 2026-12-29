(function () {
  "use strict";

  var STORAGE_KEY = "zen-lang";
  var ANNOUNCE_KEY = "zen-announce-dismissed";
  var WA_NUMBER = "36705342407";
  var EMAIL = "ramwanikirtan@gmail.com";
  var root = document.documentElement;

  /* ------------------------------------------------------------------
     1. Bilingual EN / HU engine (preserves existing links & metadata)
     ------------------------------------------------------------------ */

  function normalize(value) {
    return value === "hu" || value === "en" ? value : null;
  }

  function initialLang() {
    var fromQuery = null;
    try {
      fromQuery = normalize(new URLSearchParams(window.location.search).get("lang"));
    } catch (e) {}
    if (fromQuery) return fromQuery;

    var stored = null;
    try {
      stored = normalize(window.localStorage.getItem(STORAGE_KEY));
    } catch (e) {}
    if (stored) return stored;

    var browser = (navigator.language || "").toLowerCase();
    return browser.indexOf("hu") === 0 ? "hu" : "en";
  }

  function applyLanguage(lang) {
    lang = normalize(lang) || "en";
    root.setAttribute("lang", lang);
    root.setAttribute("data-lang", lang);

    var title = root.getAttribute("data-title-" + lang);
    if (title) document.title = title;

    var desc = root.getAttribute("data-desc-" + lang);
    var meta = document.querySelector('meta[name="description"]');
    if (desc && meta) meta.setAttribute("content", desc);

    document.querySelectorAll("[data-lang]").forEach(function (el) {
      el.setAttribute("lang", el.getAttribute("data-lang"));
    });

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === lang ? "true" : "false");
    });

    document.querySelectorAll("[data-aria-en]").forEach(function (el) {
      var label = el.getAttribute("data-aria-" + lang);
      if (label) el.setAttribute("aria-label", label);
    });

    document.querySelectorAll("a[data-wa-en]").forEach(function (a) {
      var message = a.getAttribute("data-wa-" + lang);
      if (message) {
        a.setAttribute("href", "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message));
      }
    });

    document.querySelectorAll("a[data-mail-en]").forEach(function (a) {
      var subject = a.getAttribute("data-mail-" + lang);
      if (subject) {
        a.setAttribute("href", "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject));
      }
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}

    try {
      document.dispatchEvent(new CustomEvent("zen:langchange", { detail: { lang: lang } }));
    } catch (e) {}
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLanguage(btn.getAttribute("data-set-lang"));
    });
  });

  /* ------------------------------------------------------------------
     2. Mobile navigation drawer
     ------------------------------------------------------------------ */

  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1100) setNav(false);
    });
  }

  /* ------------------------------------------------------------------
     3. Dismissible top announcement bar
     ------------------------------------------------------------------ */

  function initAnnouncement() {
    var bar = document.querySelector(".announce-bar");
    if (!bar) return;

    try {
      if (window.sessionStorage.getItem(ANNOUNCE_KEY) === "1") {
        bar.hidden = true;
        return;
      }
    } catch (e) {}

    var close = bar.querySelector(".announce-close");
    if (close) {
      close.addEventListener("click", function () {
        bar.hidden = true;
        try {
          window.sessionStorage.setItem(ANNOUNCE_KEY, "1");
        } catch (e) {}
      });
    }
  }

  /* ------------------------------------------------------------------
     4. Adaptive sticky header + scroll progress bar
     ------------------------------------------------------------------ */

  function initAdaptiveHeader() {
    var header = document.querySelector(".site-header");
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var darkBands = Array.prototype.slice.call(
      document.querySelectorAll(".section--dark, .band--dark, .cta-band, .site-footer")
    );

    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";

      if (header) {
        header.classList.toggle("is-scrolled", y > 8);
        var headerRect = header.getBoundingClientRect();
        var probeY = headerRect.top + headerRect.height * 0.55;
        var overDark = false;
        for (var i = 0; i < darkBands.length; i++) {
          var r = darkBands[i].getBoundingClientRect();
          if (r.top <= probeY && r.bottom >= probeY) {
            overDark = true;
            break;
          }
        }
        header.classList.toggle("is-dark", overDark);
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ------------------------------------------------------------------
     5. Generic accessible tab switcher (Hero workspace + Industry tabs)
     ------------------------------------------------------------------ */

  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (group) {
      var btns = Array.prototype.slice.call(group.querySelectorAll("[data-tab-btn]"));
      var panels = Array.prototype.slice.call(group.querySelectorAll("[data-tab-panel]"));

      if (!btns.length || !panels.length) return;

      function activate(id) {
        btns.forEach(function (btn) {
          var active = btn.getAttribute("data-tab-btn") === id;
          btn.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-tab-panel") !== id;
        });
      }

      btns.forEach(function (btn, idx) {
        btn.addEventListener("click", function () {
          activate(btn.getAttribute("data-tab-btn"));
        });

        btn.addEventListener("keydown", function (event) {
          var next = -1;
          if (event.key === "ArrowRight") next = (idx + 1) % btns.length;
          if (event.key === "ArrowLeft") next = (idx - 1 + btns.length) % btns.length;
          if (next >= 0) {
            event.preventDefault();
            btns[next].focus();
            activate(btns[next].getAttribute("data-tab-btn"));
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     6. Platform sticky-rail active scroll tracker
     ------------------------------------------------------------------ */

  function initPlatformRail() {
    var rail = document.querySelector(".platform-rail");
    if (!rail || !("IntersectionObserver" in window)) return;

    var links = Array.prototype.slice.call(rail.querySelectorAll('a[href^="#"]'));
    var byId = {};
    var targets = [];

    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (target) {
        byId[id] = link;
        targets.push(target);
      }
    });

    if (!targets.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("is-active"); });
        if (byId[entry.target.id]) byId[entry.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: 0 });

    targets.forEach(function (t) { observer.observe(t); });
  }

  /* ------------------------------------------------------------------
     7. Dark narrative accordion + swapping wireframe SVGs
     ------------------------------------------------------------------ */

  function initAccordion() {
    document.querySelectorAll("[data-accordion]").forEach(function (wrap) {
      var triggers = Array.prototype.slice.call(wrap.querySelectorAll("[data-acc-trigger]"));
      var panels = Array.prototype.slice.call(wrap.querySelectorAll("[data-acc-panel]"));
      var visuals = Array.prototype.slice.call(wrap.querySelectorAll("[data-acc-visual]"));

      if (!triggers.length) return;

      function openItem(id) {
        triggers.forEach(function (t) {
          t.setAttribute("aria-expanded", t.getAttribute("data-acc-trigger") === id ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.hidden = p.getAttribute("data-acc-panel") !== id;
        });
        visuals.forEach(function (v) {
          v.hidden = v.getAttribute("data-acc-visual") !== id;
        });
      }

      triggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          openItem(trigger.getAttribute("data-acc-trigger"));
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     8. Services page anchor nav active tracker
     ------------------------------------------------------------------ */

  function initAnchorNav() {
    var anchorNav = document.querySelector(".anchor-nav");
    if (!anchorNav || !("IntersectionObserver" in window)) return;

    var links = Array.prototype.slice.call(anchorNav.querySelectorAll('a[href^="#"]'));
    var byId = {};
    var blocks = [];

    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (target) {
        byId[id] = link;
        blocks.push(target);
      }
    });

    if (!blocks.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.classList.remove("is-active"); });
        if (byId[entry.target.id]) byId[entry.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });

    blocks.forEach(function (block) { observer.observe(block); });
  }

  /* ------------------------------------------------------------------
     9. Subtle scroll reveal (respects prefers-reduced-motion)
     ------------------------------------------------------------------ */

  function initReveal() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduced) return;

    var targets = Array.prototype.slice.call(
      document.querySelectorAll(
        ".showcase-item, .record-card, .service-block, .demo-step, .callout, .cell-card, .step-cell"
      )
    );

    if (!targets.length) return;

    targets.forEach(function (el) {
      el.setAttribute("data-reveal", "");
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

    targets.forEach(function (el) {
      observer.observe(el);
    });

    function revealInOrAboveViewport() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      for (var i = targets.length - 1; i >= 0; i--) {
        var el = targets[i];
        var r = el.getBoundingClientRect();
        if (r.top < vh * 1.05) {
          el.classList.add("is-visible");
          observer.unobserve(el);
          targets.splice(i, 1);
        }
      }
    }

    var revealTick = false;
    function onRevealScroll() {
      if (revealTick || !targets.length) return;
      revealTick = true;
      window.requestAnimationFrame(function () {
        revealTick = false;
        revealInOrAboveViewport();
      });
    }

    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll);
    window.requestAnimationFrame(revealInOrAboveViewport);
  }

  /* ------------------------------------------------------------------
     10. Light FAQ Accordion (#faqs)
     ------------------------------------------------------------------ */

  function initFaqAccordion() {
    document.querySelectorAll("[data-faq-accordion]").forEach(function (list) {
      var triggers = Array.prototype.slice.call(list.querySelectorAll("[data-faq-trigger]"));
      triggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          var expanded = trigger.getAttribute("aria-expanded") === "true";
          var panelId = trigger.getAttribute("aria-controls");
          var panel = panelId ? document.getElementById(panelId) : null;
          trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
          if (panel) panel.hidden = expanded;
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     11. Bilingual Client-Side AI Automation Agency Chatbot (all pages)
     ------------------------------------------------------------------ */

  function initChatbot() {
    if (document.querySelector(".zen-chat-root")) return;

    function getLang() {
      return root.getAttribute("data-lang") === "hu" ? "hu" : "en";
    }

    function normalizeText(str) {
      return (str || "")
        .toLowerCase()
        .replace(/[\u00e1\u00e0\u00e4]/g, "a")
        .replace(/[\u00e9\u00e8\u00eb]/g, "e")
        .replace(/[\u00ed\u00ec\u00ef]/g, "i")
        .replace(/[\u00f3\u00f6\u0151\u00f2]/g, "o")
        .replace(/[\u00fa\u00fc\u0171\u00f9]/g, "u")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    var WA_URL_EN = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("Hello Zen Automation, I would like a free enquiry check for my business.");
    var WA_URL_HU = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("Üdvözlöm! Ingyenes megkeresés-ellenőrzést szeretnék kérni a vállalkozásom számára.");

    var UI = {
      en: {
        fab: "Ask Zen AI",
        fabAria: "Open AI automation assistant",
        title: "Zen Assistant",
        sub: "AI automation agency FAQ & guide",
        resetAria: "Reset conversation",
        closeAria: "Close assistant",
        placeholder: "Ask about pricing, setup, WhatsApp, GDPR...",
        send: "Send",
        foot: "Runs locally in your browser · No data sent",
        welcome: "Hi! I answer common questions about how Zen Automation works — pricing, setup time, missed-call rescue, WhatsApp assistants, GDPR, or whether automation fits your business. What would you like to know?",
        chips: [
          "What do you do?",
          "How much does it cost?",
          "How long is setup?",
          "Will AI sound robotic?",
          "Missed-call rescue",
          "Is it GDPR-safe?"
        ],
        fallback: "I didn't match that exact question yet, but I can help with: what an AI automation agency does, our 7 services, pricing & free enquiry checks, setup steps, WhatsApp/missed-call rescue, human handoff, GDPR, EN/HU support, and industries we help.",
        fallbackActions: [
          { label: "Free enquiry check →", href: WA_URL_EN, ext: true },
          { label: "Contact page", href: "contact.html" }
        ]
      },
      hu: {
        fab: "Zen AI",
        fabAria: "AI-automatizálási asszisztens megnyitása",
        title: "Zen Asszisztens",
        sub: "AI-automatizálási GYIK és útmutató",
        resetAria: "Beszélgetés törlése",
        closeAria: "Asszisztens bezárása",
        placeholder: "Kérdezzen árakról, indulásról, WhatsAppról, GDPR-ról...",
        send: "Küldés",
        foot: "Helyben fut a böngészőben · Nem küld adatot",
        welcome: "Szia! Megválaszolom a leggyakoribb kérdéseket a Zen Automationról — árak, beállítási idő, kihagyott hívás mentése, WhatsApp-asszisztens, GDPR, vagy hogy illik-e a vállalkozásához. Miben segíthetek?",
        chips: [
          "Mit csináltok pontosan?",
          "Mennyibe kerül?",
          "Mennyi idő az indulás?",
          "Nem lesz robotikus?",
          "Kihagyott hívás mentése",
          "GDPR-kompatibilis?"
        ],
        fallback: "Erre a pontos kérdésre még nincs előre megírt válaszom, de szívesen segítek ezekben: mit csinál egy AI-automatizálási ügynökség, 7 szolgáltatásunk, árazás és ingyenes ellenőrzés, folyamat, WhatsApp/kihagyott hívás mentése, emberi átvétel, GDPR, EN/HU nyelv és iparágak.",
        fallbackActions: [
          { label: "Ingyenes ellenőrzés →", href: WA_URL_HU, ext: true },
          { label: "Kapcsolat", href: "contact.html" }
        ]
      }
    };

    var INTENTS = [
      {
        id: "greeting",
        phrases: ["hello", "hey", "hi", "good morning", "good evening", "who are you", "szia", "sziasztok", "udv", "udvozlom", "helloka", "ki vagy"],
        words: ["hi", "hello", "hey", "szia", "udv"],
        en: "Hello! Ask me anything about Zen Automation or how AI automation agencies help small businesses — like pricing, missed-call rescue, setup steps, accuracy, or GDPR.",
        hu: "Üdv! Kérdezzen bátran a Zen Automationról vagy arról, hogyan segít egy AI-automatizálási ügynökség — például árazásról, kihagyott hívás mentéséről, beállításról vagy GDPR-ról.",
        actionsEn: [{ label: "See demo", href: "demo.html" }, { label: "All services", href: "services.html" }],
        actionsHu: [{ label: "Demó megtekintése", href: "demo.html" }, { label: "Szolgáltatások", href: "services.html" }]
      },
      {
        id: "pricing",
        phrases: ["how much", "what does it cost", "price list", "monthly fee", "retainer", "mennyibe kerul", "mennyibe", "mi az ar", "arak", "arazas", "havi dij"],
        words: ["price", "pricing", "cost", "costs", "quote", "fee", "fees", "budget", "retainer", "expensive", "cheap", "free", "ar", "arak", "koltseg", "dij", "ajanlat", "ingyenes"],
        en: "We don't publish a guesswork price list because real cost depends on your weekly enquiry volume, channels (phone, WhatsApp, email, chat) and tools. You start with a free enquiry check, then get a short written scope and one fixed price before any work begins — zero obligation.",
        hu: "Nem teszünk közzé találgatásra épülő árlistát, mert a valós ár függ a heti megkeresésszámtól, a csatornáktól (telefon, WhatsApp, e-mail, chat) és az eszközeitől. Ingyenes ellenőrzéssel kezdünk, majd írásos hatókört és egy fix árat kap kötelezettség nélkül.",
        actionsEn: [{ label: "How pricing works", href: "pricing.html" }, { label: "Free enquiry check →", href: WA_URL_EN, ext: true }],
        actionsHu: [{ label: "Így működik az árazás", href: "pricing.html" }, { label: "Ingyenes ellenőrzés →", href: WA_URL_HU, ext: true }]
      },
      {
        id: "timeline",
        phrases: ["how long", "setup time", "time to launch", "how fast", "how does it work", "what are the steps", "mennyi ido", "meddig tart", "hogyan mukodik", "mik a lepesek", "indulas"],
        words: ["timeline", "duration", "launch", "start", "onboarding", "process", "steps", "setup", "fast", "week", "weeks", "day", "days", "ido", "folyamat", "lepes", "beallitas", "uzembe"],
        en: "We work in three small steps: (1) free enquiry check, (2) short written scope + fixed price, and (3) build, test with sample data, and handover. We focus on one gap first; the realistic timeline is confirmed in writing once we see your channels and tools.",
        hu: "Három kis lépésben dolgozunk: (1) ingyenes megkeresés-ellenőrzés, (2) rövid írásos hatókör és fix ár, (3) beállítás, mintaadatos tesztelés és átadás. Először egy rést zárunk be; a valós határidőt írásban rögzítjük.",
        actionsEn: [{ label: "See pricing process", href: "pricing.html" }, { label: "Ask on WhatsApp →", href: WA_URL_EN, ext: true }],
        actionsHu: [{ label: "Árazási folyamat", href: "pricing.html" }, { label: "Írjon WhatsAppon →", href: WA_URL_HU, ext: true }]
      },
      {
        id: "missed_call",
        phrases: ["missed call", "after hours", "speed to lead", "slow reply", "auto reply", "follow up", "unanswered quote", "kihagyott hivas", "esti uzenet", "gyors reagalas", "automatikus valasz", "utankovetes"],
        words: ["missed", "call", "calls", "reply", "replies", "followup", "follow", "quote", "quotes", "cold", "quiet", "afterhours", "hivas", "hivasok", "valasz", "ajanlat", "esti"],
        en: "Speed-to-lead and follow-up is our lead offer. When a call rings out or a message arrives after hours, an approved WhatsApp reply goes out straight away, collects the details, offers a slot if needed, alerts you with a summary, and follows up politely if it goes quiet.",
        hu: "A gyors reagálás és utánkövetés a fő ajánlatunk. Ha nem tudja felvenni a telefont vagy munkaidőn kívül írnak, azonnal elmegy egy jóváhagyott WhatsApp-válasz, összegyűjti az adatokat, értesíti Önt, és udvariasan utánkövet, ha csend marad.",
        actionsEn: [{ label: "8-step sample demo", href: "demo.html" }, { label: "Speed-to-lead details", href: "services.html#speed-to-lead" }],
        actionsHu: [{ label: "8 lépéses bemutató", href: "demo.html" }, { label: "Részletek", href: "services.html#speed-to-lead" }]
      },
      {
        id: "agency",
        phrases: ["what do you do", "what does an ai automation agency", "why zen", "what is zen", "mit csinaltok", "mit csinal", "mi az a zen", "ugynokseg"],
        words: ["agency", "studio", "zen", "automate", "automation", "purpose", "help", "ugynokseg", "studio", "automatizalas", "automatizalni"],
        en: "Zen Automation is an AI automation studio for small businesses. We close the small follow-up gaps where customers slip away — missed calls, unanswered quotes, repetitive chat questions, booking reminders and admin between tools — without hiring a call centre.",
        hu: "A Zen Automation egy kisvállalkozásoknak szóló AI-automatizálási stúdió. Bezárjuk azokat a réseket, ahol az ügyfelek eltűnnek – kihagyott hívások, válasz nélküli ajánlatok, gyakori kérdések, foglalási emlékeztetők – call center nélkül.",
        actionsEn: [{ label: "About us", href: "about.html" }, { label: "See all 7 services", href: "services.html" }],
        actionsHu: [{ label: "Rólunk", href: "about.html" }, { label: "Mind a 7 szolgáltatás", href: "services.html" }]
      },
      {
        id: "services",
        phrases: ["all services", "what services", "what do you offer", "milyen szolgaltatas", "szolgaltatasok"],
        words: ["service", "services", "offer", "package", "packages", "szolgaltatas", "szolgaltatasok", "csomag"],
        en: "We offer seven focused services: (1) Speed-to-lead & follow-up (our lead offer), (2) AI chat assistant, (3) CRM & pipeline automation, (4) AI booking & reminders, (5) Workflow automation, (6) Review automation, and (7) Local SEO & AI visibility.",
        hu: "Hét célzott szolgáltatásunk van: (1) Gyors reagálás és utánkövetés (fő ajánlat), (2) AI chatasszisztens, (3) CRM és pipeline, (4) AI időpontfoglalás és emlékeztetők, (5) Munkafolyamat-automatizálás, (6) Értékeléskérés, és (7) Helyi SEO és AI-láthatóság.",
        actionsEn: [{ label: "Explore Services", href: "services.html" }],
        actionsHu: [{ label: "Szolgáltatások részletesen", href: "services.html" }]
      },
      {
        id: "chatbot",
        phrases: ["chat assistant", "whatsapp bot", "website chat", "web chat", "ai chat", "chatasszisztens", "webchat"],
        words: ["chatbot", "chat", "assistant", "whatsapp", "bot", "messaging", "asszisztens", "uzenet"],
        en: "An AI chat assistant sits on your website or WhatsApp, answers everyday questions using your own business details, collects the customer's name and request, and hands off to you whenever a real person is needed.",
        hu: "Az AI chatasszisztens a weboldalán vagy WhatsAppon működik: a saját céges adatai alapján válaszol a gyakori kérdésekre, összegyűjti a nevet és az igényt, majd átadja Önnek, ha emberre van szükség.",
        actionsEn: [{ label: "AI chat details", href: "services.html#ai-chat" }],
        actionsHu: [{ label: "AI chat részletek", href: "services.html#ai-chat" }]
      },
      {
        id: "booking",
        phrases: ["no show", "no shows", "book appointment", "idopont foglalas", "idopontfoglalas", "emlekezteto"],
        words: ["booking", "book", "calendar", "appointment", "appointments", "reminder", "reminders", "slot", "slots", "foglalas", "idopont", "naptar", "emlekezteto"],
        en: "AI booking lets customers pick an open time even when you can't answer the desk. Confirmations go out immediately and polite reminders go out before the visit to reduce missed slots.",
        hu: "Az AI időpontfoglalás segítségével az ügyfelek akkor is választhatnak szabad időpontot, amikor Ön foglalt. A visszaigazolás azonnal, az emlékeztető pedig a látogatás előtt automatikusan elmegy.",
        actionsEn: [{ label: "Booking & reminders", href: "services.html#booking" }],
        actionsHu: [{ label: "Foglalás részletek", href: "services.html#booking" }]
      },
      {
        id: "crm",
        phrases: ["lead tracking", "track leads", "crm pipeline", "ugyfel nyilvantartas"],
        words: ["crm", "pipeline", "kanban", "spreadsheet", "track", "tracking", "lead", "leads", "nyilvantartas", "tablazat"],
        en: "With CRM & pipeline automation, every enquiry and reply lands in one clear place with visible stages (New, Follow-up, Booked) so nothing depends on memory or gets lost across phone, email and WhatsApp.",
        hu: "A CRM- és pipeline-automatizálással minden megkeresés egy átlátható helyre kerül (Új, Utánkövetés, Foglalva), így semmi sem vész el a telefon, az e-mail és a WhatsApp között.",
        actionsEn: [{ label: "CRM & pipeline", href: "services.html#crm" }],
        actionsHu: [{ label: "CRM részletek", href: "services.html#crm" }]
      },
      {
        id: "tools",
        phrases: ["switch software", "new software", "existing tools", "which tools", "uj szoftver", "meglevo eszkoz", "munkafolyamat"],
        words: ["software", "tool", "tools", "integrate", "integration", "gmail", "google", "workflow", "workflows", "technical", "coding", "szoftver", "eszkoz", "eszkozok", "integracio", "technikai", "muszaki"],
        en: "You don't need to be technical or buy a bloated software stack. We connect the tools you already use where possible — WhatsApp, phone, email, calendar and Google — and explain every new tool and its cost before you decide.",
        hu: "Nem kell műszaki háttér vagy felesleges szoftvercsere. Ahol lehet, a már használt eszközeit kötjük össze – WhatsApp, telefon, e-mail, naptár és Google –, és minden új eszközt előre egyeztetünk.",
        actionsEn: [{ label: "Workflow automation", href: "services.html#workflow" }],
        actionsHu: [{ label: "Munkafolyamatok", href: "services.html#workflow" }]
      },
      {
        id: "reviews",
        phrases: ["google review", "google reviews", "get reviews", "review request", "ertekeles kerese", "google ertekeles"],
        words: ["review", "reviews", "rating", "ratings", "stars", "feedback", "ertekeles", "ertekelesek", "velemeny", "csillag"],
        en: "After you mark a job or visit as done, one short, polite review request can go out automatically with a one-tap link to Google (or your chosen page). You control the timing so repeat asks don't happen by accident.",
        hu: "Amikor elkészültként jelöl egy munkát, egy rövid, udvarias értékeléskérés mehet ki automatikusan, egykoppintásos Google-linkkel. Az időzítést Ön szabályozza.",
        actionsEn: [{ label: "Review automation", href: "services.html#reviews" }],
        actionsHu: [{ label: "Értékeléskérés", href: "services.html#reviews" }]
      },
      {
        id: "seo",
        phrases: ["local seo", "ai visibility", "google maps", "show up", "helyi seo", "ai lathatosag"],
        words: ["seo", "local", "maps", "visibility", "search", "findable", "google", "helyi", "kereses", "lathatosag"],
        en: "Local SEO & AI visibility keeps your business details consistent and clearly structured so nearby customers find you both on Google and when asking AI assistants for a recommendation.",
        hu: "A helyi SEO és AI-láthatóság egységesen és érthetően jeleníti meg vállalkozása adatait, hogy a közelben keresők a Google-ön és az AI-asszisztensekben is megtalálják.",
        actionsEn: [{ label: "Local SEO details", href: "services.html#local-seo" }],
        actionsHu: [{ label: "Helyi SEO részletek", href: "services.html#local-seo" }]
      },
      {
        id: "guardrails",
        phrases: ["sound robotic", "wrong thing", "talk to a human", "real person", "human handoff", "stay in control", "robotikus", "emberrel beszelni", "valodi ember", "rossz valasz", "emberi atvetel"],
        words: ["robotic", "robot", "hallucinate", "hallucination", "mistake", "wrong", "human", "person", "handoff", "control", "approve", "approval", "tone", "accurate", "robotikus", "ember", "hiba", "kontroll", "jovahagyas", "hangnem"],
        en: "Every reply template, tone of voice and business fact is approved by you before going live. We set strict guardrails: if a customer asks for a person, raises a complaint, or asks something unusual, the flow pauses and alerts you immediately.",
        hu: "Minden válaszszöveget, hangnemet és céges adatot Ön hagy jóvá indulás előtt. Szigorú korlátok vannak: ha valaki embert kér, panaszt tesz vagy egyedi kérdése van, a folyamat megáll, és azonnal értesíti Önt.",
        actionsEn: [{ label: "Human touchpoints in demo", href: "demo.html" }],
        actionsHu: [{ label: "Emberi pontok a demóban", href: "demo.html" }]
      },
      {
        id: "gdpr",
        phrases: ["is it safe", "customer data", "data protection", "privacy policy", "gdpr compliant", "adatvedelem", "gdpr kompatibilis", "biztonsagos", "ugyfeladat"],
        words: ["gdpr", "privacy", "security", "secure", "safe", "data", "cookies", "tracking", "compliant", "adatvedelem", "biztonsag", "adat", "adatok", "suti"],
        en: "Yes — workflows are designed around GDPR principles and data minimisation, collecting only what is needed for the enquiry. This website itself has no forms, analytics or tracking cookies, and this chatbot runs 100% locally in your browser without sending data anywhere.",
        hu: "Igen – a folyamatokat a GDPR és az adatminimalizálás elvei alapján tervezzük. Magán ezen a weboldalon nincs űrlap, analitika vagy követő süti, ez a chatbot pedig 100%-ban helyben fut a böngészőjében.",
        actionsEn: [{ label: "Privacy notice", href: "privacy.html" }],
        actionsHu: [{ label: "Adatvédelmi tájékoztató", href: "privacy.html" }]
      },
      {
        id: "industries",
        phrases: ["who do you help", "who we help", "type of business", "my business", "small business", "kinek segit", "milyen vallalkozas"],
        words: ["garage", "garages", "trades", "clinic", "clinics", "salon", "salons", "restaurant", "restaurants", "shop", "shops", "industry", "industries", "doctor", "dentist", "plumber", "szerviz", "autoszerviz", "rendelo", "szalon", "etterem", "uzlet", "kinek", "iparag"],
        en: "We focus on busy small teams that rely on customer enquiries: garages & trades, clinics, salons, restaurants, shops and professional services. If you're not on that list, send a quick message and we'll tell you honestly if there's a fit.",
        hu: "Olyan elfoglalt kis csapatoknak segítünk, akik megkeresésekből élnek: autószervizek, szakiparosok, rendelők, szalonok, éttermek, üzletek és szakmai szolgáltatók. Ha nincs a listán, írjon röviden, és őszintén megmondjuk, illik-e.",
        actionsEn: [{ label: "Who we help", href: "who-we-help.html" }],
        actionsHu: [{ label: "Kinek segítünk", href: "who-we-help.html" }]
      },
      {
        id: "languages",
        phrases: ["both languages", "english and hungarian", "speak hungarian", "angolul es magyarul", "ketnyelvu"],
        words: ["language", "languages", "english", "hungarian", "bilingual", "magyar", "angol", "nyelv", "nyelvek"],
        en: "Yes! Both Zen Automation's team and the automations we build support English and Hungarian — replying in whichever language your customer uses, with wording approved by you in both.",
        hu: "Igen! A Zen Automation és az általunk beállított automatizálások angolul és magyarul is működnek – mindig az ügyfél nyelvén válaszolva, jóváhagyott szövegezéssel.",
        actionsEn: [{ label: "Free enquiry check →", href: WA_URL_EN, ext: true }],
        actionsHu: [{ label: "Ingyenes ellenőrzés →", href: WA_URL_HU, ext: true }]
      },
      {
        id: "demo_proof",
        phrases: ["case study", "case studies", "real clients", "social proof", "sample data", "see a demo", "esettanulmany", "referencia", "mintaadatok"],
        words: ["demo", "sample", "example", "examples", "proof", "portfolio", "client", "clients", "testimonial", "pelda", "bemutato", "demo", "ugyfel", "eredmeny"],
        en: "We are a new studio and do not publish fake logos, invented reviews or made-up client results. You can walk through our full 8-step sample garage rescue on the Demo page — clearly labelled as sample data.",
        hu: "Új stúdió vagyunk, ezért nem közlünk hamis logókat, kitalált véleményeket vagy eredményeket. A Demó oldalon végigkövethet egy teljes, 8 lépéses minta-autószerviz esetet – egyértelműen mintaadatként jelölve.",
        actionsEn: [{ label: "Walk through Demo", href: "demo.html" }, { label: "About our studio", href: "about.html" }],
        actionsHu: [{ label: "Demó végigkövetése", href: "demo.html" }, { label: "Rólunk", href: "about.html" }]
      },
      {
        id: "contact",
        phrases: ["how to contact", "get in touch", "book a call", "free check", "enquiry check", "phone number", "email address", "kapcsolatfelvetel", "elerhetoseg", "ingyenes ellenorzes"],
        words: ["contact", "email", "phone", "number", "reach", "message", "talk", "check", "audit", "kapcsolat", "telefon", "szam", "uzenet", "ellenorzes", "irni"],
        en: "There are no forms or newsletters here — just message us directly on WhatsApp (+36 70 534 2407) or email ramwanikirtan@gmail.com for a free, no-obligation enquiry check.",
        hu: "Nincs űrlap vagy hírlevél – írjon közvetlenül WhatsAppon (+36 70 534 2407) vagy e-mailben a ramwanikirtan@gmail.com címre az ingyenes, kötelezettség nélküli ellenőrzésért.",
        actionsEn: [{ label: "WhatsApp →", href: WA_URL_EN, ext: true }, { label: "Contact page", href: "contact.html" }],
        actionsHu: [{ label: "WhatsApp →", href: WA_URL_HU, ext: true }, { label: "Kapcsolat oldal", href: "contact.html" }]
      }
    ];

    function matchIntent(query) {
      var q = normalizeText(query);
      if (!q) return null;
      var qTokens = q.split(" ");
      var best = null;
      var bestScore = 0;

      for (var i = 0; i < INTENTS.length; i++) {
        var intent = INTENTS[i];
        var score = 0;

        for (var p = 0; p < intent.phrases.length; p++) {
          var phrase = intent.phrases[p];
          if (q.indexOf(phrase) !== -1) {
            score += phrase.indexOf(" ") !== -1 ? 6 : 3;
          }
        }

        for (var w = 0; w < intent.words.length; w++) {
          var word = intent.words[w];
          for (var t = 0; t < qTokens.length; t++) {
            if (qTokens[t] === word) {
              score += 2.5;
            } else if (word.length >= 5 && qTokens[t].indexOf(word) === 0) {
              score += 1.5;
            }
          }
        }

        if (score > bestScore) {
          bestScore = score;
          best = intent;
        }
      }

      return bestScore >= 2 ? best : null;
    }

    // Build DOM widget
    var wrap = document.createElement("div");
    wrap.className = "zen-chat-root";

    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "zen-chat-fab";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-controls", "zen-chat-panel");

    var fabDot = document.createElement("span");
    fabDot.className = "zen-chat-dot";
    fabDot.setAttribute("aria-hidden", "true");

    var fabLabel = document.createElement("span");
    fab.appendChild(fabDot);
    fab.appendChild(fabLabel);

    var panel = document.createElement("section");
    panel.id = "zen-chat-panel";
    panel.className = "zen-chat-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.hidden = true;

    // Header
    var head = document.createElement("div");
    head.className = "zen-chat-head";

    var headInfo = document.createElement("div");
    headInfo.className = "zen-chat-head-info";
    var headDot = document.createElement("span");
    headDot.className = "zen-chat-dot";
    headDot.setAttribute("aria-hidden", "true");
    var headText = document.createElement("div");
    var headTitle = document.createElement("div");
    headTitle.className = "zen-chat-title";
    var headSub = document.createElement("div");
    headSub.className = "zen-chat-sub";
    headText.appendChild(headTitle);
    headText.appendChild(headSub);
    headInfo.appendChild(headDot);
    headInfo.appendChild(headText);

    var headActions = document.createElement("div");
    headActions.className = "zen-chat-head-actions";
    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "zen-chat-icon-btn";
    resetBtn.innerHTML = '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "zen-chat-icon-btn";
    closeBtn.textContent = "×";
    headActions.appendChild(resetBtn);
    headActions.appendChild(closeBtn);

    head.appendChild(headInfo);
    head.appendChild(headActions);

    // Messages
    var msgList = document.createElement("div");
    msgList.className = "zen-chat-messages";
    msgList.setAttribute("aria-live", "polite");

    // Quick chips
    var chipsRow = document.createElement("div");
    chipsRow.className = "zen-chat-chips";

    // Input form
    var form = document.createElement("form");
    form.className = "zen-chat-form";
    var input = document.createElement("input");
    input.type = "text";
    input.className = "zen-chat-input";
    input.autocomplete = "off";
    var sendBtn = document.createElement("button");
    sendBtn.type = "submit";
    sendBtn.className = "zen-chat-send";
    form.appendChild(input);
    form.appendChild(sendBtn);

    // Footer disclaimer
    var foot = document.createElement("div");
    foot.className = "zen-chat-foot";

    panel.appendChild(head);
    panel.appendChild(msgList);
    panel.appendChild(chipsRow);
    panel.appendChild(form);
    panel.appendChild(foot);

    wrap.appendChild(panel);
    wrap.appendChild(fab);
    document.body.appendChild(wrap);

    var hasUserTurn = false;
    var typingTimer = 0;

    function scrollMessages() {
      msgList.scrollTop = msgList.scrollHeight;
    }

    function addBubble(role, text, actions) {
      var bubble = document.createElement("div");
      bubble.className = "zen-chat-msg " + (role === "user" ? "zen-chat-msg--user" : "zen-chat-msg--bot");
      var body = document.createElement("div");
      body.textContent = text;
      bubble.appendChild(body);

      if (actions && actions.length) {
        var actWrap = document.createElement("div");
        actWrap.className = "zen-chat-actions";
        actions.forEach(function (act) {
          var a = document.createElement("a");
          a.className = "zen-chat-action";
          a.href = act.href;
          a.textContent = act.label;
          if (act.ext) {
            a.target = "_blank";
            a.rel = "noopener";
          }
          actWrap.appendChild(a);
        });
        bubble.appendChild(actWrap);
      }

      msgList.appendChild(bubble);
      scrollMessages();
      return bubble;
    }

    function resetConversation() {
      if (typingTimer) {
        window.clearTimeout(typingTimer);
        typingTimer = 0;
      }
      hasUserTurn = false;
      msgList.innerHTML = "";
      var copy = UI[getLang()];
      addBubble("bot", copy.welcome, null);
    }

    function renderChips() {
      var copy = UI[getLang()];
      chipsRow.innerHTML = "";
      copy.chips.forEach(function (label) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "zen-chat-chip";
        chip.textContent = label;
        chip.addEventListener("click", function () {
          handleQuery(label);
        });
        chipsRow.appendChild(chip);
      });
    }

    function syncChatLanguage() {
      var copy = UI[getLang()];
      fabLabel.textContent = copy.fab;
      fab.setAttribute("aria-label", copy.fabAria);
      panel.setAttribute("aria-label", copy.title);
      headTitle.textContent = copy.title;
      headSub.textContent = copy.sub;
      resetBtn.setAttribute("aria-label", copy.resetAria);
      closeBtn.setAttribute("aria-label", copy.closeAria);
      input.placeholder = copy.placeholder;
      sendBtn.textContent = copy.send;
      foot.textContent = copy.foot;
      renderChips();
      if (!hasUserTurn) {
        resetConversation();
      }
    }

    function handleQuery(rawText) {
      var text = (rawText || "").trim();
      if (!text) return;
      hasUserTurn = true;
      addBubble("user", text, null);
      input.value = "";

      if (typingTimer) window.clearTimeout(typingTimer);

      var typing = document.createElement("div");
      typing.className = "zen-chat-msg zen-chat-msg--bot";
      typing.setAttribute("aria-hidden", "true");
      typing.innerHTML = '<span class="zen-chat-typing"><span></span><span></span><span></span></span>';
      msgList.appendChild(typing);
      scrollMessages();

      var lang = getLang();
      var intent = matchIntent(text);
      var replyText = intent
        ? intent[lang].replace(/&ndash;/g, "–")
        : UI[lang].fallback;
      var replyActions = intent
        ? (lang === "hu" ? intent.actionsHu : intent.actionsEn)
        : UI[lang].fallbackActions;

      typingTimer = window.setTimeout(function () {
        typingTimer = 0;
        if (typing.parentNode) typing.parentNode.removeChild(typing);
        addBubble("bot", replyText, replyActions);
      }, 240);
    }

    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        window.requestAnimationFrame(function () {
          input.focus();
          scrollMessages();
        });
      }
    }

    fab.addEventListener("click", function () {
      setOpen(panel.hidden);
    });

    closeBtn.addEventListener("click", function () {
      setOpen(false);
      fab.focus();
    });

    resetBtn.addEventListener("click", function () {
      resetConversation();
      input.focus();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      handleQuery(input.value);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        setOpen(false);
        fab.focus();
      }
    });

    document.querySelectorAll("[data-open-chat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setOpen(true);
      });
    });

    document.addEventListener("zen:langchange", syncChatLanguage);

    syncChatLanguage();
  }

  [
    initAnnouncement,
    initAdaptiveHeader,
    initTabs,
    initPlatformRail,
    initAccordion,
    initAnchorNav,
    initReveal,
    initFaqAccordion,
    initChatbot
  ].forEach(function (fn) {
    try { fn(); } catch (e) {}
  });

  applyLanguage(initialLang());
})();
