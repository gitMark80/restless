// Restless.faith storefront behavior for the static pages. Plain script, no
// build step. Everything here is an enhancement: every book, link and buy
// button works with JavaScript off.
//
//   1. Header: light/dark switch, and the Search and Menu panels.
//   2. Bookstore (/books): search, category and format filters kept in the
//      URL (so a filtered view can be shared and survives the Back button).
//   3. Product pages: swipeable image gallery, zoom, sticky mobile buy bar.
//   4. Analytics through rf.js (window.rfTrack). An outbound click is a
//      click, never a sale, and search text is never sent.
(function () {
  "use strict";

  var track = function (name, data) {
    try {
      if (window.rfTrack) window.rfTrack(name, data);
    } catch (e) {
      /* analytics must never break the page */
    }
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- 1. header -------------------------------------------------------------

  document.addEventListener("click", function (event) {
    var toggle = event.target.closest && event.target.closest("[data-theme-toggle]");
    if (toggle) {
      var root = document.documentElement;
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("restless-theme", next); } catch (e) { /* this visit only */ }
      return;
    }
    // A click anywhere outside an open panel closes it.
    $$("details[data-popover][open]").forEach(function (panel) {
      if (!panel.contains(event.target)) panel.open = false;
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    $$("details[data-popover][open]").forEach(function (panel) {
      panel.open = false;
      var summary = $("summary", panel);
      if (summary) summary.focus();
    });
  });
  $$("details[data-popover]").forEach(function (panel) {
    panel.addEventListener("toggle", function () {
      if (!panel.open) return;
      $$("details[data-popover][open]").forEach(function (other) { if (other !== panel) other.open = false; });
      var input = $("input[type=search]", panel);
      if (input && panel.classList.contains("header-search")) input.focus();
    });
  });

  // Home page: which question or intention someone opened, and which
  // collection they chose.
  $$("details[data-rf-question]").forEach(function (item) {
    var counted = false;
    item.addEventListener("toggle", function () {
      if (!item.open || counted) return;
      counted = true;
      track("Home Answer Opened", { topic: item.getAttribute("data-rf-question") });
    });
  });
  $$("details[data-rf-category]").forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open && item.dataset.rfSeen !== "1") {
        item.dataset.rfSeen = "1";
        if (item.dataset.rfInitial !== "1") track("Category Selected", { category: item.getAttribute("data-rf-category") });
      }
    });
    if (item.open) { item.dataset.rfSeen = "1"; item.dataset.rfInitial = "1"; }
  });
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[data-rf-category]");
    if (link) track("Category Selected", { category: link.getAttribute("data-rf-category") });
  }, true);

  // Audiobook samples, anywhere: counted once per sample per page.
  $$("audio[data-rf-sample]").forEach(function (audio) {
    var counted = false;
    audio.addEventListener("play", function () {
      // One sample at a time.
      $$("audio[data-rf-sample]").forEach(function (other) { if (other !== audio) other.pause(); });
      if (counted) return;
      counted = true;
      track("Audiobook Sample Played", { book: audio.getAttribute("data-rf-sample") });
    });
  });

  // --- 2. bookstore ------------------------------------------------------------

  var controls = $("[data-store-controls]");
  if (controls) {
    var CATEGORIES = $$("[data-filter-category]", controls).map(function (b) { return b.dataset.filterCategory; }).filter(function (v) { return v !== "all"; });
    var INTENTS = {};
    try { INTENTS = JSON.parse($("[data-store-intents]").textContent); } catch (e) { INTENTS = {}; }
    var input = $("input[type=search]", controls);
    var countEl = $("[data-store-count]");
    var emptyEl = $("[data-store-empty]");
    var intentEl = $("[data-store-intent]");
    var sections = {};
    $$("[data-store-section]").forEach(function (s) { sections[s.dataset.storeSection] = s; });
    var state = { q: "", categories: [], format: "all", intent: "" };

    var readUrl = function () {
      var p = new URLSearchParams(location.search);
      state.q = (p.get("q") || "").slice(0, 80);
      state.categories = (p.get("category") || "").split(",").filter(function (c) { return CATEGORIES.indexOf(c) !== -1; });
      var f = p.get("format");
      state.format = f === "book" || f === "audiobook" ? f : "all";
      var i = p.get("intent") || "";
      state.intent = INTENTS[i] ? i : "";
    };
    var writeUrl = function () {
      var p = new URLSearchParams(location.search);
      ["q", "category", "format", "intent"].forEach(function (k) { p.delete(k); });
      if (state.q) p.set("q", state.q);
      if (state.categories.length) p.set("category", state.categories.join(","));
      if (state.format !== "all") p.set("format", state.format);
      if (state.intent) p.set("intent", state.intent);
      var query = p.toString().replace(/%2C/g, ",");
      try { history.replaceState(history.state, "", location.pathname + (query ? "?" + query : "") + location.hash); } catch (e) { /* fine */ }
    };
    var plural = function (n, one, many) { return n + " " + (n === 1 ? one : many); };

    var apply = function () {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = { book: 0, audiobook: 0 };
      Object.keys(sections).forEach(function (kind) {
        var sectionOn = state.format === "all" || state.format === kind;
        $$("[data-product]", sections[kind]).forEach(function (card) {
          var ok = sectionOn;
          if (ok && state.categories.length) ok = state.categories.indexOf(card.dataset.category) !== -1;
          if (ok && state.intent) ok = (" " + card.dataset.intents + " ").indexOf(" " + state.intent + " ") !== -1;
          if (ok && words.length) ok = words.every(function (w) { return card.dataset.search.indexOf(w) !== -1; });
          card.hidden = !ok;
          if (ok) shown[kind] += 1;
        });
        sections[kind].hidden = shown[kind] === 0;
      });
      // When only audiobooks are showing, their section leads the page.
      if (sections.audiobook) sections.audiobook.toggleAttribute("data-solo", shown.book === 0);

      $$("[data-filter-category]", controls).forEach(function (b) {
        var v = b.dataset.filterCategory;
        b.setAttribute("aria-pressed", String(v === "all" ? state.categories.length === 0 : state.categories.indexOf(v) !== -1));
      });
      $$("[data-filter-format]", controls).forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.filterFormat === state.format));
      });
      if (input.value !== state.q) input.value = state.q;
      intentEl.hidden = !state.intent;
      if (state.intent) $("[data-store-intent-label]").textContent = INTENTS[state.intent];

      var parts = [];
      if (shown.book) parts.push(plural(shown.book, "book", "books"));
      if (shown.audiobook) parts.push(plural(shown.audiobook, "audiobook", "audiobooks"));
      var filtered = !!(state.q || state.categories.length || state.format !== "all" || state.intent);
      countEl.textContent = parts.length ? parts.join(" and ") + (filtered ? " found" : "") : "No results";
      emptyEl.hidden = parts.length !== 0;
      $$("[data-store-clear]").forEach(function (b) { if (b.closest("[data-store-controls]")) b.hidden = !filtered; });
      return shown.book + shown.audiobook;
    };

    var searchTimer = null;
    input.addEventListener("input", function () {
      state.q = input.value.trim().slice(0, 80);
      var total = apply();
      writeUrl();
      clearTimeout(searchTimer);
      if (state.q.length < 2) return;
      // Counted after a pause in typing, as a result bucket only: the words
      // someone searches for are never sent.
      searchTimer = setTimeout(function () {
        track("Product Searched", { results: total === 0 ? "none" : total <= 3 ? "1-3" : "4+" });
      }, 1200);
    });
    controls.addEventListener("submit", function (event) { event.preventDefault(); input.blur(); });
    controls.addEventListener("click", function (event) {
      var cat = event.target.closest("[data-filter-category]");
      var fmt = event.target.closest("[data-filter-format]");
      if (cat) {
        var v = cat.dataset.filterCategory;
        if (v === "all") state.categories = [];
        else {
          var at = state.categories.indexOf(v);
          if (at === -1) state.categories.push(v); else state.categories.splice(at, 1);
          if (at === -1) track("Category Selected", { category: v });
        }
      } else if (fmt) {
        state.format = fmt.dataset.filterFormat;
        if (state.format !== "all") track("Category Selected", { category: state.format === "audiobook" ? "audiobooks" : "books" });
      } else return;
      apply();
      writeUrl();
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest("[data-store-clear]")) return;
      state = { q: "", categories: [], format: "all", intent: "" };
      apply();
      writeUrl();
      input.focus();
    });

    // Remember how far down the shelf someone was, so Back from a book lands
    // them in the same place with the same filters.
    var scrollKey = function () { return "rf-store-scroll:" + location.search; };
    window.addEventListener("pagehide", function () {
      try { sessionStorage.setItem(scrollKey(), String(window.scrollY)); } catch (e) { /* fine */ }
    });
    var restoreScroll = function () {
      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (!nav || nav.type !== "back_forward") return;
      try {
        var y = parseInt(sessionStorage.getItem(scrollKey()) || "", 10);
        if (y > 0) window.scrollTo(0, y);
      } catch (e) { /* fine */ }
    };

    readUrl();
    controls.hidden = false;
    apply();
    restoreScroll();
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      readUrl();
      apply();
    });
  }

  // --- 3. product pages ----------------------------------------------------------

  var productPage = $("[data-product-page]");
  if (productPage) {
    var bookId = productPage.getAttribute("data-product-page");
    track("Product Viewed", { book: bookId });

    var trackEl = $("[data-gallery-track]");
    var slides = $$("[data-gallery-slide]");
    var thumbs = $$("[data-gallery-thumb]");
    var goTo = function (i) {
      var slide = slides[i];
      if (!slide) return;
      trackEl.scrollTo({ left: slide.offsetLeft - trackEl.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
    };
    var setCurrent = function (i) {
      thumbs.forEach(function (t, n) { if (n === i) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    };
    thumbs.forEach(function (thumb, i) {
      thumb.addEventListener("click", function () { goTo(i); setCurrent(i); });
    });
    if (trackEl && slides.length > 1) {
      var scrollTimer = null;
      trackEl.addEventListener("scroll", function () {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(function () { setCurrent(Math.round(trackEl.scrollLeft / trackEl.clientWidth)); }, 80);
      }, { passive: true });
      trackEl.addEventListener("keydown", function (event) {
        var now = Math.round(trackEl.scrollLeft / trackEl.clientWidth);
        if (event.key === "ArrowRight") { event.preventDefault(); goTo(Math.min(slides.length - 1, now + 1)); }
        if (event.key === "ArrowLeft") { event.preventDefault(); goTo(Math.max(0, now - 1)); }
      });
    }

    // Zoom: a full-screen viewer over the same images.
    var box = $("[data-lightbox]");
    var boxImg = $("[data-lightbox-img]");
    var boxCaption = $("[data-lightbox-caption]");
    var at = 0;
    var previewsCounted = false;
    var show = function (i) {
      at = (i + slides.length) % slides.length;
      var img = $("img", slides[at]);
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      boxCaption.textContent = slides.length > 1 ? img.alt + " (" + (at + 1) + " of " + slides.length + ")" : img.alt;
      var single = slides.length < 2;
      $("[data-lightbox-prev]").hidden = single;
      $("[data-lightbox-next]").hidden = single;
      if (slides[at].dataset.kind === "interior" && !previewsCounted) {
        previewsCounted = true;
        track("Interior Preview Opened", { book: bookId });
      }
    };
    var openBox = function (i) {
      if (!box || typeof box.showModal !== "function") return;
      show(i);
      box.showModal();
    };
    slides.forEach(function (slide, i) { slide.addEventListener("click", function () { openBox(i); }); });
    $$("[data-gallery-open]").forEach(function (b) {
      b.addEventListener("click", function () { openBox(parseInt(b.getAttribute("data-gallery-open"), 10)); });
    });
    if (box) {
      $("[data-lightbox-close]").addEventListener("click", function () { box.close(); });
      $("[data-lightbox-prev]").addEventListener("click", function () { show(at - 1); });
      $("[data-lightbox-next]").addEventListener("click", function () { show(at + 1); });
      box.addEventListener("click", function (event) { if (event.target === box) box.close(); });
      box.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") show(at + 1);
        if (event.key === "ArrowLeft") show(at - 1);
      });
      var touchX = null;
      box.addEventListener("touchstart", function (event) { touchX = event.touches[0].clientX; }, { passive: true });
      box.addEventListener("touchend", function (event) {
        if (touchX === null) return;
        var dx = event.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    // Phone: once the main buy button scrolls away, keep one within reach.
    var bar = $("[data-buy-bar]");
    var primary = $("[data-primary-buy]");
    if (bar && primary) {
      var ticking = false;
      var place = function () {
        ticking = false;
        var away = primary.getBoundingClientRect().bottom < 0;
        if (bar.hidden === !away) return;
        bar.hidden = !away;
        document.body.classList.toggle("has-buy-bar", away);
      };
      var onMove = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(place);
      };
      window.addEventListener("scroll", onMove, { passive: true });
      window.addEventListener("resize", onMove);
      place();
    }
  }
})();
