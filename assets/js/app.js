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

  [
    initAnnouncement,
    initAdaptiveHeader,
    initTabs,
    initPlatformRail,
    initAccordion,
    initAnchorNav,
    initReveal
  ].forEach(function (fn) {
    try { fn(); } catch (e) {}
  });

  applyLanguage(initialLang());
})();
