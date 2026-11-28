/* Hope for Poors — site interactions */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  /* ---- Mobile navigation ---- */
  var toggle = document.querySelector(".nav-toggle");
  var scrim = document.querySelector(".nav-scrim");
  var nav = document.getElementById("site-nav");
  var compact = window.matchMedia("(max-width: 1040px)");
  function setNav(open) {
    open = open && compact.matches;
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      nav.style.setProperty("--menu-top", toggle.closest("header").getBoundingClientRect().bottom + "px");
      nav.querySelector("a").focus();
    }
  }
  toggle.addEventListener("click", function () { setNav(!document.body.classList.contains("nav-open")); });
  scrim.addEventListener("click", function () { setNav(false); toggle.focus(); });
  nav.addEventListener("click", function (event) { if (event.target.closest("a")) setNav(false); });
  compact.addEventListener("change", function () { setNav(false); });
  window.addEventListener("pageshow", function (event) { if (event.persisted) setNav(false); });
  document.addEventListener("focusin", function (event) {
    if (!event.target.closest(".site-header") && document.body.classList.contains("nav-open")) setNav(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (document.body.classList.contains("nav-open")) { setNav(false); toggle.focus(); }
    closeLightbox();
  });

  /* ---- Header shadow on scroll ---- */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- Footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Gallery filters + lightbox ---- */
  var lightbox = document.querySelector(".lightbox");
  var lastFocus = null;
  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (lastFocus) lastFocus.focus();
  }
  function bindGallery() {
  var filterBtns = document.querySelectorAll(".filters button");
  var figures = document.querySelectorAll(".masonry figure");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      figures.forEach(function (fig) {
        fig.classList.toggle("is-hidden", f !== "all" && fig.getAttribute("data-cat") !== f);
      });
    });
  });

    var allFigures = document.querySelectorAll(".masonry figure, .event-photos figure");
    var lbImg = lightbox.querySelector("img");
    var lbCap = lightbox.querySelector("p");
    var lbClose = lightbox.querySelector("button");
    allFigures.forEach(function (fig) {
      function open() {
        var img = fig.querySelector("img");
        lastFocus = fig;
        lbImg.src = img.getAttribute("data-full") || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = fig.querySelector("figcaption") ? fig.querySelector("figcaption").textContent : "";
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        lbClose.focus();
      }
      fig.addEventListener("click", open);
      fig.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  }

  if (lightbox) {
    import("/assets/js/gallery-content.js")
      .then(function (module) { return module.loadGallery(); })
      .catch(function () { /* The built-in gallery remains available offline. */ })
      .then(bindGallery);
  }

  /* ---- Donate popup: online payment + bank details ---- */
  var PAY_URL = "https://pages.nimbbl.tech/hopeforpoors";
  var BANK = [
    ["Account name", "HOPE FOR POORS", true],
    ["Account number", "42562162186", true],
    ["IFSC code", "SBIN0008442", true],
    ["Account type", "CURRENT", false],
    ["Bank", "State Bank of India", false],
    ["Branch", "SAKET", false]
  ];
  var donateModal = null;
  var donateLastFocus = null;
  var canCopy = !!(navigator.clipboard && window.isSecureContext);

  function buildDonateModal() {
    var rows = BANK.map(function (r) {
      var copy = r[2] && canCopy
        ? '<button type="button" class="copy-btn" data-copy="' + r[1] + '" aria-label="Copy ' + r[0] + '">Copy</button>'
        : "";
      return "<dt>" + r[0] + "</dt><dd>" + (r[2] ? "<strong>" + r[1] + "</strong>" : r[1]) + copy + "</dd>";
    }).join("");
    var el = document.createElement("div");
    el.className = "donate-modal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "donate-modal-title");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<div class="donate-modal__panel">' +
        '<button type="button" class="donate-modal__close" aria-label="Close">&times;</button>' +
        '<p class="eyebrow">Support our work</p>' +
        '<h2 id="donate-modal-title">Make a donation</h2>' +
        '<p class="donate-modal__intro">Choose how you would like to give.</p>' +
        '<div class="donate-choice">' +
          '<a class="donate-choice__btn donate-choice__btn--online" href="' + PAY_URL + '" target="_blank" rel="noopener">' +
            '<span class="donate-choice__label">Pay online with Nimbbl</span>' +
            '<small>UPI, card, net banking or wallet</small>' +
          "</a>" +
          '<button type="button" class="donate-choice__btn donate-choice__btn--offline" aria-expanded="false" aria-controls="donate-modal-bank">' +
            '<span class="donate-choice__label">View bank transfer details</span>' +
            '<small>Bank transfer details</small>' +
          "</button>" +
        "</div>" +
        '<div class="donate-modal__bank bank" id="donate-modal-bank" hidden>' +
          '<p class="donate-modal__tag">Bank transfer</p>' +
          "<h3>Bank account details</h3>" +
          '<div class="bank-brand">' +
            '<img src="/assets/img/sbi-logo.svg" alt="State Bank of India logo" width="44" height="44">' +
            "<span><strong>State Bank of India</strong><small>Saket branch</small></span>" +
          "</div>" +
          "<dl>" + rows + "</dl>" +
          '<p class="form-note">For a receipt after transferring, <a href="/contact">contact the team</a> with your transaction reference. Reg. No. 1946 · PAN AACTH9454R · NGO Darpan ID DL/2023/0366168.</p>' +
        "</div>" +
      "</div>";
    document.body.appendChild(el);

    el.addEventListener("click", function (e) {
      if (e.target === el || e.target.closest(".donate-modal__close")) { closeDonate(); return; }
      if (e.target.closest("a")) { donateLastFocus = null; closeDonate(); return; }
      var offline = e.target.closest(".donate-choice__btn--offline");
      if (offline) {
        var bank = el.querySelector(".donate-modal__bank");
        var show = bank.hidden;
        bank.hidden = !show;
        offline.setAttribute("aria-expanded", String(show));
        offline.classList.toggle("is-active", show);
        if (show) bank.scrollIntoView({ block: "nearest", behavior: "smooth" });
        return;
      }
      var btn = e.target.closest(".copy-btn");
      if (btn) {
        navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(function () {
          btn.textContent = "Copied";
          btn.classList.add("is-copied");
          setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("is-copied"); }, 1800);
        }).catch(function () {
          var row = btn.closest("dd");
          var range = document.createRange();
          range.selectNodeContents(row.querySelector("strong"));
          var selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          btn.textContent = "Text selected";
        });
      }
    });
    el.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(el.querySelectorAll("a[href], button"), function (n) { return !n.closest("[hidden]"); });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return el;
  }

  function openDonate(trigger) {
    if (!donateModal) donateModal = buildDonateModal();
    donateLastFocus = compact.matches && nav.contains(trigger) ? toggle : trigger;
    setNav(false);
    var bankPanel = donateModal.querySelector(".donate-modal__bank");
    var offlineBtn = donateModal.querySelector(".donate-choice__btn--offline");
    bankPanel.hidden = true;
    offlineBtn.setAttribute("aria-expanded", "false");
    offlineBtn.classList.remove("is-active");
    donateModal.classList.add("is-open");
    donateModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    donateModal.querySelector(".donate-modal__close").focus();
  }
  function closeDonate() {
    if (!donateModal || !donateModal.classList.contains("is-open")) return;
    donateModal.classList.remove("is-open");
    donateModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (donateLastFocus) donateLastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest('a[href^="' + PAY_URL + '"]');
    if (!link || link.hasAttribute("data-direct") || link.closest(".donate-modal")) return;
    e.preventDefault();
    openDonate(link);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDonate(); });

  /* ---- Donation amount picker ---- */
  var picker = document.querySelector("[data-amount-picker]");
  if (picker) {
    var impact = {
      "500": "₹500 can provide a month of nutritious meals for one child.",
      "1000": "₹1,000 can give a child a full set of books, stationery and a school bag.",
      "2500": "₹2,500 can fund a basic health check-up camp for an entire family cluster.",
      "5000": "₹5,000 can help a woman start a small livelihood with tools and training.",
      "other": "Every rupee is tracked and reported. Thank you for choosing your own amount."
    };
    var radios = picker.querySelectorAll('input[name="amount"]');
    var cause = document.getElementById("d-cause");
    var live = document.querySelector("[data-impact]");
    function restoreSelection() {
      var params = new URLSearchParams(location.search);
      cause.value = params.get("cause") || "";
      if (cause.selectedIndex < 0) cause.selectedIndex = 0;
      var amount = Array.from(radios).find(function (radio) { return radio.value === params.get("amount"); });
      (amount || picker.querySelector("[value='1000']")).checked = true;
      live.textContent = impact[picker.querySelector(":checked").value];
    }
    function changeSelection(key, value) {
      var url = new URL(location.href);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
      if (url.href !== location.href) history.pushState(null, "", url);
      restoreSelection();
    }
    cause.addEventListener("change", function () { changeSelection("cause", cause.value); });
    radios.forEach(function (radio) {
      radio.addEventListener("change", function () { changeSelection("amount", radio.value); });
    });
    window.addEventListener("popstate", restoreSelection);
    restoreSelection();
  }

  // The GitHub Pages and Vercel sites serve static files. Submit visitor forms to the existing Netlify form handler.
  if (["hopeforpoors00-ai.github.io", "hopeforpoors.vercel.app"].includes(location.hostname)) {
    document.querySelectorAll("form[data-netlify]").forEach(function (form) {
      form.action = new URL(form.getAttribute("action"), "https://hopeforpoors.org").href;
    });
  }

  /* ---- Form validation (progressive enhancement) ---- */
  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    function fieldOf(input) { return input.closest(".field"); }
    function showError(input) {
      var field = fieldOf(input);
      if (!field) return;
      var err = field.querySelector(".error");
      var invalid = !input.checkValidity();
      field.classList.toggle("has-error", invalid);
      input.setAttribute("aria-invalid", String(invalid));
      if (err && invalid) {
        if (input.validity.valueMissing) err.textContent = "This field is required.";
        else if (input.validity.typeMismatch && input.type === "email") err.textContent = "Please enter a valid email address.";
        else if (input.validity.patternMismatch) err.textContent = input.getAttribute("data-pattern-msg") || "Please check the format.";
        else if (input.validity.rangeUnderflow) err.textContent = "Please enter at least ₹" + input.min + ".";
        else err.textContent = "Please check this field.";
      }
    }
    form.querySelectorAll("input, select, textarea").forEach(function (input) {
      if (input.type === "hidden" || input.closest(".hidden-field")) return;
      input.addEventListener("blur", function () { if (input.value) showError(input); });
      input.addEventListener("input", function () { if (fieldOf(input) && fieldOf(input).classList.contains("has-error")) showError(input); });
    });
    form.addEventListener("submit", function (e) {
      var firstBad = null;
      form.querySelectorAll("input, select, textarea").forEach(function (input) {
        if (input.type === "hidden" || input.closest(".hidden-field") || input.closest("[hidden]")) return;
        showError(input);
        if (!input.checkValidity() && !firstBad) firstBad = input;
      });
      if (firstBad) { e.preventDefault(); firstBad.focus(); return; }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true"); }
    });
  });
})();
