/* Schwerkraft — site behaviour.
   No cookies, no storage, no tracking, no network requests. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = (document.body && document.body.getAttribute("data-lang")) || "en";

  var TEXT = {
    en: {
      thinking: [
        "Thinking",
        "Searching Monica across email, docs, calendar",
        "Checking the DPA follow-up",
        "Comparing proposal and contract",
        "Reading the renewal invite",
        "Resolving Daniel Kraus",
        "Preparing the call brief"
      ],
      done: "Brief ready · 14 sources checked on this device",
      groups: { dpa: "the revised DPA", discount: "the missing discount", daniel: "Daniel from finance" },
      copied: "Copied",
      copy: "Copy",
      menu: "Menu",
      close: "Close",
      copiedStatus: "Email address copied.",
      needSubject: "What I need — Schwerkraft",
      evAll: "Evidence · 14 matches from 4 source types",
      evGroup: "Evidence · {n} sources for {g}",
      verify: "Checked in your browser just now: {c} cookies · {x} requests to other servers."
    },
    de: {
      thinking: [
        "Denkt nach",
        "Sucht Monica in E-Mails, Dokumenten, Kalender",
        "Prüft den zugesagten AVV",
        "Vergleicht Angebot und Vertrag",
        "Liest die Einladung zur Verlängerung",
        "Ordnet Daniel Kraus zu",
        "Erstellt das Gesprächsbriefing"
      ],
      done: "Briefing fertig · 14 Quellen auf diesem Gerät geprüft",
      groups: { dpa: "den überarbeiteten AVV", discount: "den fehlenden Rabatt", daniel: "Daniel aus dem Finanzbereich" },
      copied: "Kopiert",
      copy: "Kopieren",
      menu: "Menü",
      close: "Schließen",
      copiedStatus: "E-Mail-Adresse kopiert.",
      needSubject: "Was ich brauche — Schwerkraft",
      evAll: "Belege · 14 Treffer aus 4 Quellenarten",
      evGroup: "Belege · {n} Quellen für {g}",
      verify: "Soeben in Ihrem Browser geprüft: {c} Cookies · {x} Anfragen an fremde Server."
    }
  };
  var T = TEXT[lang] || TEXT.en;

  /* ---------- Nav border on scroll ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      doc.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? T.close : T.menu;
    };
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) setOpen(false);
    });
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    nav.querySelectorAll(".nav-links a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Product window: brief first, evidence one click deeper ---------- */
  var demo = document.querySelector("[data-demo]");
  if (demo) {
    var buttons = demo.querySelectorAll(".segmented button");
    var panels = { brief: demo.querySelector('[data-panel="brief"]'), evidence: demo.querySelector('[data-panel="evidence"]') };
    var rows = demo.querySelectorAll(".ev-table tbody tr");
    var filterBar = demo.querySelector("[data-filter]");
    var filterLabel = demo.querySelector("[data-filter-label]");
    var question = demo.querySelector("[data-question]");
    var thinkingText = demo.querySelector("[data-thinking-text]");
    var fullQuestion = question ? question.textContent : "";

    var setView = function (view, focusPanel) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === view)); });
      Object.keys(panels).forEach(function (k) {
        if (panels[k]) panels[k].hidden = k !== view;
      });
      if (focusPanel && panels[view]) {
        var target = view === "evidence" ? panels[view].querySelector(".ev-scroll") : panels[view];
        if (target) target.focus({ preventScroll: true });
      }
    };

    var setFilter = function (group) {
      rows.forEach(function (r) {
        var match = !group || r.getAttribute("data-group") === group;
        r.classList.toggle("is-dim", !match);
        r.classList.toggle("is-focus", !!group && match);
      });
      if (filterBar) {
        filterBar.hidden = !group;
        if (group && filterLabel) filterLabel.textContent = T.groups[group] || group;
      }
    };

    /* Typing + thinking sequence, played once when the window comes into view.
       Any interaction skips straight to the finished state. */
    var finished = false;
    var demoIo = null;
    var finish = function () {
      if (finished) return;
      finished = true;
      if (demoIo) demoIo.disconnect();
      if (question) question.textContent = fullQuestion;
      demo.classList.remove("is-pending", "is-thinking");
      demo.classList.add("is-done");
      if (thinkingText) { thinkingText.classList.remove("is-changing"); thinkingText.textContent = T.done; }
    };
    var later = function (fn, ms) { window.setTimeout(function () { if (!finished) fn(); }, ms); };
    var status = function (view, group) {
      if (!finished || !thinkingText) return;
      if (view !== "evidence") { thinkingText.textContent = T.done; return; }
      if (!group) { thinkingText.textContent = T.evAll; return; }
      var n = demo.querySelectorAll('.ev-table tbody tr[data-group="' + group + '"]').length;
      thinkingText.textContent = T.evGroup.replace("{n}", n).replace("{g}", T.groups[group] || group);
    };

    var play = function () {
      if (!question || reduceMotion) { finish(); return; }
      var i = 0;
      var typeNext = function () {
        i += 1;
        question.textContent = fullQuestion.slice(0, i);
        if (i < fullQuestion.length) { later(typeNext, 26); return; }
        later(think, 380);
      };
      var step = 0;
      var think = function () {
        demo.classList.add("is-thinking");
        var next = function () {
          if (step >= T.thinking.length || !thinkingText) { finish(); return; }
          thinkingText.classList.add("is-changing");
          later(function () {
            thinkingText.textContent = T.thinking[step];
            thinkingText.classList.remove("is-changing");
            step += 1;
            later(next, step === 1 ? 650 : 560);
          }, 160);
        };
        next();
      };
      later(typeNext, 350);
    };

    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        finish();
        setFilter(null);
        setView(b.getAttribute("data-view"), false);
        status(b.getAttribute("data-view"), null);
      });
    });

    demo.querySelectorAll("[data-show]").forEach(function (link) {
      link.addEventListener("click", function () {
        finish();
        setView("evidence", true);
        setFilter(link.getAttribute("data-show"));
        status("evidence", link.getAttribute("data-show"));
        var first = demo.querySelector(".ev-table tr.is-focus");
        if (first) {
          var r = first.getBoundingClientRect();
          if (r.top < 90 || r.bottom > window.innerHeight) first.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    });

    var clear = demo.querySelector("[data-clear]");
    if (clear) clear.addEventListener("click", function () { setFilter(null); status("evidence", null); });

    if ("IntersectionObserver" in window && !reduceMotion) {
      demo.classList.add("is-pending");
      if (question) question.textContent = "";
      if (thinkingText) thinkingText.textContent = "";
      demoIo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { demoIo.disconnect(); play(); }
      }, { threshold: 0.2 });
      demoIo.observe(demo);
    } else {
      finish();
    }
  }

  /* ---------- People graph: why it matters ---------- */
  var graph = document.querySelector("[data-graph]");
  if (graph) {
    var why = graph.querySelector("[data-graph-why]");
    graph.querySelectorAll(".node").forEach(function (node) {
      var show = function () { if (why) why.innerHTML = node.getAttribute("data-why"); };
      node.addEventListener("mouseenter", show);
      node.addEventListener("focus", show);
      node.addEventListener("click", show);
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); }
      });
    });
  }

  /* ---------- Contact ---------- */
  var contact = document.querySelector("[data-contact-email]");
  var email = contact ? contact.getAttribute("data-contact-email") : "";

  var copyBtn = document.querySelector("[data-copy-email]");
  var copyStatus = document.querySelector("[data-copy-status]");
  if (copyBtn && email) {
    copyBtn.addEventListener("click", function () {
      var done = function () {
        copyBtn.textContent = T.copied;
        if (copyStatus) copyStatus.textContent = T.copiedStatus;
        window.setTimeout(function () { copyBtn.textContent = T.copy; if (copyStatus) copyStatus.textContent = ""; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { window.prompt("", email); });
      } else {
        window.prompt("", email);
      }
    });
  }

  var needForm = document.querySelector("[data-need-form]");
  if (needForm && email) {
    needForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var field = needForm.querySelector("textarea");
      var body = field ? field.value.trim() : "";
      var href = "mailto:" + email + "?subject=" + encodeURIComponent(T.needSubject) + (body ? "&body=" + encodeURIComponent(body) : "");
      window.location.href = href;
    });
  }
  /* ---------- Check this page: verified in the visitor's own browser ---------- */
  var vBtn = document.querySelector("[data-verify]");
  var vOut = document.querySelector("[data-verify-out]");
  if (vBtn && vOut) {
    vBtn.addEventListener("click", function () {
      var cookies = document.cookie ? document.cookie.split(";").filter(function (c) { return c.trim(); }).length : 0;
      var foreign = 0;
      if (window.performance && performance.getEntriesByType) {
        performance.getEntriesByType("resource").forEach(function (r) {
          try { if (new URL(r.name).origin !== window.location.origin) foreign += 1; } catch (e) { /* ignore */ }
        });
      }
      vOut.textContent = T.verify.replace("{c}", cookies).replace("{x}", foreign);
    });
  }
})();
