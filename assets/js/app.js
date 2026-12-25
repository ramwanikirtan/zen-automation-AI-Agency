(function () {
  "use strict";

  var STORAGE_KEY = "zen-lang";
  var WA_NUMBER = "36705342407";
  var EMAIL = "ramwanikirtan@gmail.com";
  var root = document.documentElement;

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
     V2 visual layer: scroll progress, reveal, spotlight, parallax, anchors
     ------------------------------------------------------------------ */

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function hasFinePointer() {
    return !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }

  function initScrollUI() {
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var header = document.querySelector(".site-header");
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
      if (header) header.classList.toggle("is-scrolled", y > 8);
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

  function initReveal() {
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) return;

    var groups = [
      [".service-grid > .service-card", 70],
      [".service-stack > .service-block", 90],
      [".gap-grid > .gap-card", 80],
      [".steps > .step-card", 90],
      [".audience-grid > .audience-item", 60],
      [".faq-grid > .faq-item", 70],
      [".principle-grid > .principle-card", 80],
      [".audience-cards > .audience-card", 70],
      [".owner-grid > .owner-card", 80],
      [".contact-cards > .contact-card", 90],
      [".info-grid > .info-card", 90],
      [".demo-meta > .demo-meta-item", 70],
      [".prose > section", 0]
    ];
    var singles = [
      ".section-head",
      ".pull-line",
      ".callout",
      ".notice",
      ".mini-timeline",
      ".section-foot",
      ".split > .stack",
      ".cta-copy",
      ".cta-actions",
      ".prose-narrow",
      ".tagline-band .container",
      ".service-feature",
      ".service-feature .stack",
      ".service-feature .feature-side",
      ".service-note",
      ".anchor-nav"
    ];
    var items = [];

    function add(el, delay) {
      if (!el || el.hasAttribute("data-reveal")) return;
      el.setAttribute("data-reveal", "");
      if (delay) el.style.setProperty("--reveal-delay", delay + "ms");
      items.push(el);
    }

    groups.forEach(function (group) {
      document.querySelectorAll(group[0]).forEach(function (el, i) {
        add(el, Math.min(i, 5) * group[1]);
      });
    });

    singles.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        add(el, 0);
      });
    });

    if (!items.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    items.forEach(function (el) {
      observer.observe(el);
    });

    window.requestAnimationFrame(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      items.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92 && rect.bottom > 0) {
          el.classList.add("is-visible");
        }
      });
    });
  }

  function initSpotlight() {
    if (prefersReducedMotion() || !hasFinePointer()) return;

    document.querySelectorAll(".card, .gap-card, .audience-item").forEach(function (el) {
      el.classList.add("spotlight");
      el.addEventListener("pointermove", function (event) {
        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty("--mx", x.toFixed(1) + "%");
        el.style.setProperty("--my", y.toFixed(1) + "%");
      });
    });
  }

  function initHeroParallax() {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    var hero = document.querySelector(".hero");
    var visual = document.querySelector(".hero-visual");
    if (!hero || !visual) return;

    var frame = 0;

    hero.addEventListener("pointermove", function (event) {
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        var rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        visual.style.setProperty("--px", (x * 2).toFixed(3));
        visual.style.setProperty("--py", (y * 2).toFixed(3));
      });
    });

    hero.addEventListener("pointerleave", function () {
      visual.style.setProperty("--px", "0");
      visual.style.setProperty("--py", "0");
    });
  }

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
        links.forEach(function (link) {
          link.classList.remove("is-active");
        });
        var active = byId[entry.target.id];
        if (active) active.classList.add("is-active");
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    blocks.forEach(function (block) {
      observer.observe(block);
    });
  }

  [initScrollUI, initReveal, initSpotlight, initHeroParallax, initAnchorNav].forEach(function (fn) {
    try {
      fn();
    } catch (e) {}
  });

  applyLanguage(initialLang());
})();
