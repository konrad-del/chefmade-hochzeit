/**
 * Chefmade wedding inquiry one-pager.
 *
 * HANDOFF
 * Submit builds a URL to https://chefmade.de/dinings/create and appends:
 *   - gclid, gbraid, wbraid, and utm_* captured from the landing URL
 *   - address (venue) and message — the only form fields /dinings/create
 *     currently prefills from the query string (verified 20 Nov 2026)
 *   - occasion=WD, plus name, email, phone, date_time and adults so they
 *     are ready if Nuventure adds prefill later (they are ignored today)
 *
 * Date, guest count, style, tasting, wishes, extras, and contact details
 * are also folded into `message`, which is the only free-text field that
 * is actually prefilled today.
 *
 * gclid (and the other tracking keys) are written to localStorage on landing
 * under "chefmade_wedding_tracking" so they survive a later navigation or
 * a refresh without the original query string. That storage is origin-bound
 * and does not carry over to chefmade.de; the query string is the handoff.
 *
 * Submit navigates to the constructed /dinings/create URL. Tracking
 * params are captured into localStorage on landing so they survive
 * in-site navigation before that handoff.
 */
(function () {
  "use strict";

  var CREATE_URL = "https://chefmade.de/dinings/create";
  var STORAGE_KEY = "chefmade_wedding_tracking";
  var TRACKING_KEYS = [
    "gclid",
    "gbraid",
    "wbraid",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content"
  ];
  var MIN_GUESTS = 20;
  var MAX_GUESTS = 150;

  /* Optional blocks are gated by window.FEATURES (defined in the inline
     head script so they can be hidden before first paint). Flip a flag
     to true once real copy exists. This object is the same reference. */
  var FEATURES = window.FEATURES || {
    reviews: true,
    pricing: false,
    casestudy: true,
    faq: false,
    addons: false,
    addonrows: true,
    regionchefs: true,
    webinar: false,
    email: false,
    langtoggle: false,
    stagingPlaceholders: true
  };
  window.FEATURES = FEATURES;

  /* Page is English-first. German strings are kept here so DE can be
     restored later. The language toggle is a placeholder only - do not
     wire a real switch until the DE/DA copy is signed off. Hidden via
     FEATURES.langtoggle until then. */
  var I18N = {
    en: {
      locale: "en-GB",
      next: "Continue",
      submit: "Enquire about your wedding",
      guestsSuffix: " guests",
      tastingYes: "Yes, please",
      tastingNo: "No, thank you",
      playReviews: "Play reviews",
      pauseReviews: "Pause reviews",
      extraOne: "1 extra",
      extraMany: "{n} extras",
      handoffDate: "Date",
      handoffVenue: "Venue",
      handoffGuests: "Guests",
      handoffStyle: "Style",
      handoffTasting: "Tasting",
      handoffName: "Name",
      handoffEmail: "Email",
      handoffPhone: "Phone",
      includedKicker: "What’s included?",
      includedAlways1: "Always",
      includedAlways2: "Included",
      includedGuest1: "Guest",
      includedGuest2: "Favourites",
      includedVenue1: "Around",
      includedVenue2: "the venue",
      includedOptional: "Optional",
      includedLearnMore: "Learn more",
      includedConsultation: "Consultation call",
      includedChefSelection: "Chef selection",
      includedMenu: "Personalised menu",
      includedTasting: "Tasting",
      includedIngredients: "Finest ingredients",
      includedBackup: "Backup plan",
      includedWine: "[Wine pairing]",
      includedOyster: "[Oyster station]",
      includedLive: "[Live station]",
      includedDessert: "[Dessert table]",
      includedStaff: "[Service staff]",
      includedTableware: "[Tableware & décor]",
      includedVenues: "[Premium venues]",
      includedStyling: "[Event styling]",
      includedPhoto: "[Event photography]",
      caseHeading: "One wedding, start to finish",
      caseKicker: "[Wedding name / venue]",
      caseMenu: "Menu",
      casePrice: "Price",
      casePerPerson: "per person",
      caseGuests: "guests",
      caseChefPhoto: "[Chef photo]",
      caseChefName: "[Chef name]",
      caseChefName2: "[Chef name 2]",
      caseRestaurant: "[Restaurant background]",
      caseCoupleNames: "[Couple names]",
      caseWeddingMeta: "[Wedding location · Month Year]",
      caseQuote: "[Quote]",
      caseRating: "[Rating]",
      caseCourse1: "[Course 1]",
      caseCourse2: "[Course 2]",
      caseCourse3: "[Course 3]",
      caseCourse4: "[Course 4]",
      caseCourse5: "[Course 5]",
      caseCourseDesc: "[Short description]",
      casePricePer: "[€ / person]",
      casePriceLine: "[Guests] guests · [€ total]",
      casePriceNote: "[What’s included in the price]"
    },
    de: {
      locale: "de-DE",
      next: "Weiter",
      submit: "Hochzeit anfragen",
      guestsSuffix: " Gäste",
      tastingYes: "Ja, bitte",
      tastingNo: "Nein, danke",
      playReviews: "Bewertungen abspielen",
      pauseReviews: "Bewertungen pausieren",
      extraOne: "1 Extra",
      extraMany: "{n} Extras",
      handoffDate: "Datum",
      handoffVenue: "Ort",
      handoffGuests: "Gäste",
      handoffStyle: "Stil",
      handoffTasting: "Tasting",
      handoffName: "Name",
      handoffEmail: "E-Mail",
      handoffPhone: "Telefon",
      includedKicker: "Was ist dabei?",
      includedAlways1: "IMMER",
      includedAlways2: "INKLUSIVE",
      includedGuest1: "GÄSTE-",
      includedGuest2: "LIEBLINGE",
      includedVenue1: "RUND UM",
      includedVenue2: "DIE LOCATION",
      includedOptional: "Optional",
      includedLearnMore: "Mehr erfahren",
      includedConsultation: "Beratungsgespräch",
      includedChefSelection: "Kochauswahl",
      includedMenu: "Personalisiertes Menü",
      includedTasting: "Tasting",
      includedIngredients: "Beste Zutaten",
      includedBackup: "Backup-Plan",
      includedWine: "[Weinbegleitung]",
      includedOyster: "[Austern-Station]",
      includedLive: "[Live-Station]",
      includedDessert: "[Dessert-Tisch]",
      includedStaff: "[Service-Personal]",
      includedTableware: "[Geschirr & Tischdeko]",
      includedVenues: "[Premium-Locations]",
      includedStyling: "[Event-Styling]",
      includedPhoto: "[Eventfotografie]",
      caseHeading: "Eine Hochzeit von A bis Z",
      caseKicker: "[Hochzeitsname / Location]",
      caseMenu: "Menü",
      casePrice: "Preis",
      casePerPerson: "pro Person",
      caseGuests: "Gäste",
      caseChefPhoto: "[Chef-Foto]",
      caseChefName: "[Kochname]",
      caseChefName2: "[Kochname 2]",
      caseRestaurant: "[Restaurant-Hintergrund]",
      caseCoupleNames: "[Namen des Paares]",
      caseWeddingMeta: "[Hochzeitsort · Monat Jahr]",
      caseQuote: "[Zitat]",
      caseRating: "[Bewertung]",
      caseCourse1: "[Gang 1]",
      caseCourse2: "[Gang 2]",
      caseCourse3: "[Gang 3]",
      caseCourse4: "[Gang 4]",
      caseCourse5: "[Gang 5]",
      caseCourseDesc: "[Kurzbeschreibung]",
      casePricePer: "[€ / Person]",
      casePriceLine: "[Gäste] Gäste · [€ gesamt]",
      casePriceNote: "[Was im Preis enthalten ist]"
    },
    da: {
      locale: "da-DK",
      next: "[DA]",
      submit: "[DA]",
      guestsSuffix: "[DA]",
      tastingYes: "[DA]",
      tastingNo: "[DA]",
      playReviews: "[DA]",
      pauseReviews: "[DA]",
      extraOne: "[DA]",
      extraMany: "[DA]",
      handoffDate: "[DA]",
      handoffVenue: "[DA]",
      handoffGuests: "[DA]",
      handoffStyle: "[DA]",
      handoffTasting: "[DA]",
      handoffName: "[DA]",
      handoffEmail: "[DA]",
      handoffPhone: "[DA]",
      includedKicker: "[DA]",
      includedAlways1: "[DA]",
      includedAlways2: "[DA]",
      includedGuest1: "[DA]",
      includedGuest2: "[DA]",
      includedVenue1: "[DA]",
      includedVenue2: "[DA]",
      includedOptional: "[DA]",
      includedLearnMore: "[DA]",
      includedConsultation: "[DA]",
      includedChefSelection: "[DA]",
      includedMenu: "[DA]",
      includedTasting: "[DA]",
      includedIngredients: "[DA]",
      includedBackup: "[DA]",
      includedWine: "[DA]",
      includedOyster: "[DA]",
      includedLive: "[DA]",
      includedDessert: "[DA]",
      includedStaff: "[DA]",
      includedTableware: "[DA]",
      includedVenues: "[DA]",
      includedStyling: "[DA]",
      includedPhoto: "[DA]",
      caseHeading: "[DA]",
      caseKicker: "[DA]",
      caseMenu: "[DA]",
      casePrice: "[DA]",
      casePerPerson: "[DA]",
      caseGuests: "[DA]",
      caseChefPhoto: "[DA]",
      caseChefName: "[DA]",
      caseChefName2: "[DA]",
      caseRestaurant: "[DA]",
      caseCoupleNames: "[DA]",
      caseWeddingMeta: "[DA]",
      caseQuote: "[DA]",
      caseRating: "[DA]",
      caseCourse1: "[DA]",
      caseCourse2: "[DA]",
      caseCourse3: "[DA]",
      caseCourse4: "[DA]",
      caseCourse5: "[DA]",
      caseCourseDesc: "[DA]",
      casePricePer: "[DA]",
      casePriceLine: "[DA]",
      casePriceNote: "[DA]"
    }
  };
  var copy = I18N.en;

  var DEFAULT_GUESTS = 80;

  var state = {
    step: 1,
    date: "",
    location: "",
    guests: DEFAULT_GUESTS,
    style: "",
    wishes: "",
    tasting: "",
    name: "",
    email: "",
    phone: "",
    message: "",
    extras: []
  };

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function captureTracking() {
    var params = new URLSearchParams(window.location.search);
    var stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (e) {
      stored = {};
    }
    var changed = false;
    TRACKING_KEYS.forEach(function (key) {
      var val = params.get(key);
      if (val) {
        stored[key] = val;
        changed = true;
      }
    });
    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      } catch (e) {}
    }
    return stored;
  }

  function trackingFromStorage() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Build the /dinings/create handoff URL.
   * Server-side prefill today: address, message only. Other names are
   * included for a future Nuventure change and are ignored until then.
   */
  function buildHandoffUrl() {
    var url = new URL(CREATE_URL);
    var tracking = Object.assign({}, trackingFromStorage(), captureTracking());
    TRACKING_KEYS.forEach(function (key) {
      if (tracking[key]) url.searchParams.set(key, tracking[key]);
    });
    if (state.location) url.searchParams.set("address", state.location);
    url.searchParams.set("occasion", "WD");
    if (state.name) url.searchParams.set("name", state.name);
    if (state.email) url.searchParams.set("email", state.email);
    if (state.phone) url.searchParams.set("phone", state.phone);
    if (state.date) url.searchParams.set("date_time", state.date);
    if (state.guests) url.searchParams.set("adults", String(state.guests));

    var lines = [];
    lines.push("Wedding enquiry from hochzeit.chefmade.de");
    if (state.date) lines.push("Date: " + state.date);
    if (state.guests) lines.push("Guests: " + state.guests);
    if (state.style) lines.push("Style: " + state.style);
    if (state.tasting) {
      var tastingLabel = state.tasting;
      if (state.tasting === "ja") tastingLabel = "Yes";
      else if (state.tasting === "nein") tastingLabel = "No";
      lines.push("Tasting: " + tastingLabel);
    }
    if (state.wishes) lines.push("Wishes: " + state.wishes);
    if (state.extras.length) lines.push("Extras: " + state.extras.join(", "));
    if (state.name) lines.push("Name: " + state.name);
    if (state.email) lines.push("Email: " + state.email);
    if (state.phone) lines.push("Phone: " + state.phone);
    if (state.message) {
      lines.push("");
      lines.push(state.message);
    }
    url.searchParams.set("message", lines.join("\n"));
    return url.toString();
  }

  function applyGclidToCreateLinks() {
    var tracking = captureTracking();
    qsa("a.js-create-link, a[href*='/dinings/create']").forEach(function (a) {
      try {
        var url = new URL(a.getAttribute("href"), "https://chefmade.de");
        TRACKING_KEYS.forEach(function (key) {
          if (tracking[key]) url.searchParams.set(key, tracking[key]);
        });
        url.searchParams.set("occasion", "WD");
        // Keep path + query; if the href was relative, rebuild against chefmade.de
        if (/^https?:/i.test(a.getAttribute("href")) || a.classList.contains("js-create-link")) {
          a.setAttribute("href", url.toString());
        } else {
          a.setAttribute("href", url.pathname + url.search);
        }
      } catch (e) {}
    });
  }

  function toIsoDate(val) {
    if (!val) return "";
    val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var m = val.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (m) {
      var dd = m[1].padStart(2, "0");
      var mm = m[2].padStart(2, "0");
      return m[3] + "-" + mm + "-" + dd;
    }
    return val;
  }

  function formatDate(val) {
    var iso = toIsoDate(val);
    if (!iso) return "";
    var parts = iso.split("-");
    if (parts.length !== 3 || !/^\d{4}$/.test(parts[0])) return val;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    try {
      return new Intl.DateTimeFormat(copy.locale, {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(d);
    } catch (e) {
      return iso;
    }
  }

  function tastingLabel(val) {
    if (val === "ja") return copy.tastingYes;
    if (val === "nein") return copy.tastingNo;
    return "";
  }

  function setGuests(n, source) {
    n = Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, n));
    state.guests = n;
    qsa("#guests-value, #hero-guests-value").forEach(function (el) {
      el.textContent = String(n);
    });
    var hidden = qs("#guests");
    if (hidden) hidden.value = String(n);
    qsa("#guests-dec, #hero-guests-dec").forEach(function (btn) {
      btn.disabled = n <= MIN_GUESTS;
    });
    qsa("#guests-inc, #hero-guests-inc").forEach(function (btn) {
      btn.disabled = n >= MAX_GUESTS;
    });
    if (source !== "silent") renderPreview();
  }

  function renderPreview() {
    var hasAny = !!(state.date || state.location || state.style || state.tasting || state.guests);
    var empty = qs("#preview-empty");
    var rows = qs("#preview-rows");
    if (!empty || !rows) return;
    // Always show rows once the user has started; guests have a default so
    // we show the card content after any real field is touched, or always
    // show guests. Cleaner: show rows if date, location, style or tasting
    // is set; otherwise the empty prompt, but still list guests if default
    // feels odd. We'll show rows whenever anything beyond the default guests
    // is set.
    var filled = !!(state.date || state.location || state.style || state.tasting);
    empty.hidden = filled;
    rows.hidden = !filled;
    var dateEl = qs("#pv-date");
    var locEl = qs("#pv-location");
    var guestsEl = qs("#pv-guests");
    var styleEl = qs("#pv-style");
    var tastingEl = qs("#pv-tasting");
    if (dateEl) {
      dateEl.textContent = formatDate(state.date) || "—";
      dateEl.classList.toggle("is-empty", !state.date);
      dateEl.classList.toggle("gold", !!state.date);
    }
    if (locEl) {
      locEl.textContent = state.location || "—";
      locEl.classList.toggle("is-empty", !state.location);
    }
    if (guestsEl) {
      guestsEl.textContent = state.guests + copy.guestsSuffix;
    }
    if (styleEl) {
      styleEl.textContent = state.style || "—";
      styleEl.classList.toggle("is-empty", !state.style);
    }
    if (tastingEl) {
      tastingEl.textContent = tastingLabel(state.tasting) || "—";
      tastingEl.classList.toggle("is-empty", !state.tasting);
    }
    var extrasRow = qs("#pv-extras-row");
    var extrasEl = qs("#pv-extras");
    if (extrasRow && extrasEl) {
      if (FEATURES.addons && state.extras.length) {
        extrasRow.hidden = false;
        extrasEl.textContent = state.extras.join(", ");
        extrasEl.classList.remove("is-empty");
      } else {
        extrasRow.hidden = true;
        extrasEl.textContent = "";
      }
    }
    var filledNow = !!(state.date || state.location || state.style || state.tasting || state.extras.length);
    if (empty && rows) {
      empty.hidden = filledNow;
      rows.hidden = !filledNow;
    }
    syncExtrasUi();
  }

  function setStep(n) {
    state.step = n;
    qsa(".step-panel").forEach(function (panel) {
      var step = Number(panel.getAttribute("data-step"));
      panel.hidden = step !== n;
    });
    qsa(".progress-step").forEach(function (el) {
      var step = Number(el.getAttribute("data-progress"));
      el.classList.toggle("is-active", step === n);
      el.classList.toggle("is-done", step < n);
    });
    var back = qs("#btn-back");
    var next = qs("#btn-next");
    if (back) back.hidden = n === 1;
    if (next) next.textContent = n === 3 ? copy.submit : copy.next;
  }

  function clearErrors(root) {
    qsa(".field.is-invalid", root || document).forEach(function (f) {
      f.classList.remove("is-invalid");
    });
  }

  function markInvalid(name) {
    var field = qs('[data-field="' + name + '"]');
    if (field) field.classList.add("is-invalid");
  }

  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function validateStep(n) {
    clearErrors();
    var ok = true;
    if (n === 1) {
      // Prefer the form fields; fall back to hero-b fields.
      var date = (qs("#date") && qs("#date").value.trim()) || (qs("#hero-date") && qs("#hero-date").value.trim()) || state.date;
      var location = (qs("#location") && qs("#location").value.trim()) || (qs("#hero-location") && qs("#hero-location").value.trim()) || state.location;
      state.date = date;
      state.location = location;
      if (!state.date) {
        markInvalid("date");
        ok = false;
      }
      if (!state.location) {
        markInvalid("location");
        ok = false;
      }
      // Hero-b has no data-field wrappers with those names on the hero card.
      if (!ok && qs("#hero-form") && !qs("#date")) {
        /* fields live only in the form below */
      }
      if (!state.date && qs("#hero-date")) qs("#hero-date").style.borderColor = "#b42318";
      if (!state.location && qs("#hero-location")) qs("#hero-location").style.borderColor = "#b42318";
    }
    if (n === 2) {
      if (!state.style) {
        markInvalid("style");
        ok = false;
      }
      if (!state.tasting) {
        markInvalid("tasting");
        ok = false;
      }
    }
    if (n === 3) {
      if (!state.name) {
        markInvalid("name");
        ok = false;
      }
      if (!state.email || !validEmail(state.email)) {
        markInvalid("email");
        ok = false;
      }
      if (!state.phone) {
        markInvalid("phone");
        ok = false;
      }
    }
    return ok;
  }

  function readInputs() {
    var date = qs("#date");
    var location = qs("#location");
    var wishes = qs("#wishes");
    var name = qs("#name");
    var email = qs("#email");
    var phone = qs("#phone");
    var message = qs("#message");
    if (date) state.date = date.value.trim();
    if (location) state.location = location.value.trim();
    if (wishes) state.wishes = wishes.value.trim();
    if (name) state.name = name.value.trim();
    if (email) state.email = email.value.trim();
    if (phone) state.phone = phone.value.trim();
    if (message) state.message = message.value.trim();
    // Hero-b mirrors
    var hd = qs("#hero-date");
    var hl = qs("#hero-location");
    if (hd && hd.value.trim()) state.date = hd.value.trim();
    if (hl && hl.value.trim()) state.location = hl.value.trim();
    renderPreview();
  }

  function syncHeroToForm() {
    var date = qs("#date");
    var location = qs("#location");
    var hd = qs("#hero-date");
    var hl = qs("#hero-location");
    if (hd && date && hd.value) date.value = hd.value;
    if (hl && location && hl.value) location.value = hl.value;
    if (date && hd && date.value && !hd.value) hd.value = date.value;
    if (location && hl && location.value && !hl.value) hl.value = location.value;
  }

  function showHandoffDialog() {
    var url = buildHandoffUrl();
    var summary = qs("#handoff-summary");
    var urlEl = qs("#handoff-url");
    var dialog = qs("#handoff-dialog");
    if (summary) {
      summary.innerHTML =
        "<dt>" + copy.handoffDate + "</dt><dd>" + (formatDate(state.date) || "—") + "</dd>" +
        "<dt>" + copy.handoffVenue + "</dt><dd>" + (state.location || "—") + "</dd>" +
        "<dt>" + copy.handoffGuests + "</dt><dd>" + state.guests + "</dd>" +
        "<dt>" + copy.handoffStyle + "</dt><dd>" + (state.style || "—") + "</dd>" +
        "<dt>" + copy.handoffTasting + "</dt><dd>" + (tastingLabel(state.tasting) || "—") + "</dd>" +
        "<dt>" + copy.handoffName + "</dt><dd>" + (state.name || "—") + "</dd>" +
        "<dt>" + copy.handoffEmail + "</dt><dd>" + (state.email || "—") + "</dd>" +
        "<dt>" + copy.handoffPhone + "</dt><dd>" + (state.phone || "—") + "</dd>";
    }
    if (urlEl) urlEl.textContent = url;
    window.location.assign(url);
  }

  function bindFaq() {
    qsa(".faq-item button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.parentElement;
        var open = item.classList.contains("is-open");
        qsa(".faq-item").forEach(function (el) {
          el.classList.remove("is-open");
        });
        if (!open) item.classList.add("is-open");
      });
    });
  }

  function applyDemo() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("inkl") === "1") {
      var openFirst = qs(".orbit-core .orbit-item") || qs(".orbit-item");
      if (openFirst) {
        openFirst.setAttribute("aria-expanded", "true");
        openFirst.classList.add("is-open");
      }
    }
    if (params.get("extras") === "1" && FEATURES.addons) {
      state.extras = ["[Service staff]", "[Wine pairing]"];
      syncExtrasUi();
    }
    if (params.get("demo") !== "1") return;
    state.date = "19.06.2027";
    state.location = "Hamburg";
    state.guests = 80;
    state.style = "Seated dinner";
    state.tasting = "ja";
    state.wishes = "";
    state.name = "Anna & Jonas";
    state.email = "anna@example.com";
    state.phone = "+49 151 0000000";
    var date = qs("#date");
    var locationInput = qs("#location");
    var name = qs("#name");
    var email = qs("#email");
    var phone = qs("#phone");
    if (date) date.value = state.date;
    if (locationInput) locationInput.value = state.location;
    if (name) name.value = state.name;
    if (email) email.value = state.email;
    if (phone) phone.value = state.phone;
    var hd = qs("#hero-date");
    var hl = qs("#hero-location");
    if (hd) hd.value = state.date;
    if (hl) hl.value = state.location;
    setGuests(80, "silent");
    qsa(".chip").forEach(function (chip) {
      chip.classList.toggle("is-selected", chip.getAttribute("data-style") === state.style);
    });
    qsa(".toggle-card").forEach(function (card) {
      var on = card.getAttribute("data-tasting") === state.tasting;
      card.classList.toggle("is-selected", on);
      var input = qs("input", card);
      if (input) input.checked = on;
    });
    if (params.get("extras") === "1" && FEATURES.addons) {
      state.extras = ["[Service staff]", "[Wine pairing]"];
    }
    if (params.get("inkl") === "1") {
      var first = qs(".orbit-core .orbit-item, .inkl-card-include, .orbit-item");
      if (first) {
        first.setAttribute("aria-expanded", "true");
        first.classList.add("is-open");
      }
    }
    var jump = Number(params.get("step") || "2");
    if (jump < 1 || jump > 3) jump = 2;
    setStep(jump);
    renderPreview();
    syncExtrasUi();
    if (params.get("shot") === "form") {
      document.body.classList.add("shot-form");
    }
    if (params.get("shot") !== "form") {
      var form = qs("#anfrage");
      if (form) form.scrollIntoView({ block: "start" });
    }
  }

  function extraLabel(btn) {
    return (btn && (btn.getAttribute("data-extra") || "")).trim();
  }

  function setExtra(label, on) {
    if (!label) return;
    var i = state.extras.indexOf(label);
    if (on && i === -1) state.extras.push(label);
    if (!on && i !== -1) state.extras.splice(i, 1);
    syncExtrasUi();
    renderPreview();
  }

  function toggleExtra(label) {
    setExtra(label, state.extras.indexOf(label) === -1);
  }

  function syncExtrasUi() {
    qsa("[data-extra]").forEach(function (btn) {
      var on = state.extras.indexOf(extraLabel(btn)) !== -1;
      btn.classList.toggle("is-selected", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var mark = btn.querySelector(".extra-toggle, .inkl-plus");
      if (mark) {
        mark.setAttribute("aria-hidden", "true");
        if (mark.classList.contains("inkl-plus")) {
          if (!mark.getAttribute("data-idle")) mark.setAttribute("data-idle", mark.textContent || "+");
          mark.textContent = on ? "✓" : (mark.getAttribute("data-idle") || "+");
        }
      }
    });
    var list = qs("#extras-list");
    var field = qs("#extras-field");
    if (field) field.hidden = !FEATURES.addons;
    if (list && !list.querySelector("[data-extra]")) {
      // Legacy path: only selected extras are listed, with a remove control.
      if (!state.extras.length) {
        list.innerHTML = "";
      } else {
        list.innerHTML = state.extras.map(function (label) {
          return '<button type="button" class="chip is-selected extras-chip" data-remove-extra="' +
            label.replace(/"/g, "&quot;") + '">' + label + " ×</button>";
        }).join("");
        list.querySelectorAll("[data-remove-extra]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            setExtra(btn.getAttribute("data-remove-extra"), false);
          });
        });
      }
      if (field) field.hidden = !FEATURES.addons || !state.extras.length;
    }
    qsa(".inkl-summary").forEach(function (bar) {
      var n = state.extras.length;
      bar.hidden = n === 0;
      var text = bar.querySelector(".inkl-summary-count");
      if (text) text.textContent = n === 1 ? copy.extraOne : copy.extraMany.replace("{n}", String(n));
    });
  }

  function initReviewsStrip() {
    var root = qs(".reviews-strip");
    if (!root) return;
    var btn = qs(".reviews-toggle", root);
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    function applyReduce() {
      var on = reduce.matches;
      root.classList.toggle("is-reduced", on);
      if (btn) btn.hidden = on;
    }
    applyReduce();
    if (reduce.addEventListener) reduce.addEventListener("change", applyReduce);
    var shot = new URLSearchParams(window.location.search).get("shot");
    if (shot === "reviews" || shot === "top") {
      root.classList.add("is-paused");
      if (btn) {
        btn.setAttribute("aria-pressed", "true");
        btn.setAttribute("aria-label", copy.playReviews);
      }
    }
    if (btn) {
      btn.addEventListener("click", function () {
        var paused = root.classList.toggle("is-paused");
        btn.setAttribute("aria-pressed", paused ? "true" : "false");
        btn.setAttribute("aria-label", paused ? copy.playReviews : copy.pauseReviews);
      });
    }
    var viewport = qs(".reviews-viewport", root);
    if (viewport) {
      viewport.addEventListener("touchstart", function () {
        root.classList.add("is-touching");
      }, { passive: true });
      viewport.addEventListener("touchend", function () {
        window.setTimeout(function () { root.classList.remove("is-touching"); }, 800);
      }, { passive: true });
    }
  }


  function initEditorialRows() {
    var rows = qsa(".ed-row");
    var reveals = qsa(".iv2-reveal");
    if (!rows.length && !reveals.length) return;
    var html = document.documentElement;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var force = html.classList.contains("shot") || html.classList.contains("shot-inkl") || html.classList.contains("shot-full") || html.classList.contains("shot-anim") || reduce;
    if (force || !("IntersectionObserver" in window)) {
      rows.forEach(function (row) { row.classList.add("is-inview"); });
      reveals.forEach(function (el) { el.classList.add("is-inview"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    if (reveals.length) reveals.forEach(function (el) { io.observe(el); });
    else rows.forEach(function (row) { io.observe(row); });
  }


  function initCaseStudy() {
    var bento = qs(".case-bento");
    if (!bento) return;
    var html = document.documentElement;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var force = html.classList.contains("shot") || html.classList.contains("shot-case") || html.classList.contains("shot-full") || reduce;
    if (!FEATURES.casestudy && !html.classList.contains("shot-case")) return;
    if (force || !("IntersectionObserver" in window)) {
      bento.classList.add("is-inview");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    io.observe(bento);
  }

  function initInklusive() {
    qsa(".orbit-item, .inkl-expand").forEach(function (btn) {
      var group = btn.closest("[data-inkl-group]") || btn.parentElement;
      function open(pin) {
        var already = btn.getAttribute("aria-expanded") === "true";
        qsa(".orbit-item, .inkl-expand", group).forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
          other.classList.remove("is-open");
        });
        if (!already || pin === "hover") {
          btn.setAttribute("aria-expanded", "true");
          btn.classList.add("is-open");
        }
      }
      btn.addEventListener("click", function (e) {
        if (e.target.closest("[data-extra], .extra-add")) return;
        open("click");
      });
      btn.addEventListener("mouseenter", function () {
        if (window.matchMedia("(hover: hover)").matches) open("hover");
      });
    });
    qsa("[data-extra]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleExtra(extraLabel(btn));
      });
    });
  }


  /* Region list is data-driven so DE (or other) regions can be added later
     without rewriting the markup. Ads can preselect a region with
     ?region=copenhagen|aarhus|aalborg|odense or #region-copenhagen etc.
     Unknown or missing values leave the generic hero title. */
  var DEFAULT_HERO_TITLE = "Wedding Catering";
  var CALENDAR_URL = "https://calendar.app.google/d9tpBwHNuPxtKbaC8";
  /* Chefs per region. Real data only (Dec 4 brief): the Danish menus come
     from Konrad in their original language; the German chefs are the ones
     featured on the chefmade.de/private-dining/<region> pages, with the menu
     name, courses and price as shown there. A chef with placeholder: true is
     a gap in the content (no data yet): it stays behind data-placeholder, so
     the live-hostname guard hides it. Each region carries a market ("dk" or
     "de") for the window.MARKET switch. */
  var CHEF_IMG = "assets/img/chefs/";
  var NIKLAS = {
    name: "Niklas",
    avatar: CHEF_IMG + "niklas-avatar.webp",
    big: CHEF_IMG + "niklas-big.webp",
    bigPos: "50% 30%",
    alt: "A chef presenting the menu to guests at a long table under a tent",
    menuName: "Bryllupsmenu",
    courses: [
      "Snacks: Gougeres - trøffelcreme - sortfodsskinke / Hjertevaffel - rørt salat af skaldyr - radiser / Krokette af braiserede oksehaler - purløgscreme - puré på mørke bær & sort hvidløg",
      "Hjemmebagt brød & smør",
      "CITRUS-RIMMET FÆRØSK LAKS: Passionsfrugtpuré - karamelliseret pastinakcreme - melon - agurk - crudité - urter - vinaigrette på citrusfrugter & estragonolie",
      "DANSK OKSEMØRBRAD: Kartoffel krokette - sellericreme - grillet løg & syltet løg - hyldeblomst syltet karotte - sennepsfrø - rødvinssauce",
      "HVID CHOKOLADEMOUSSE MED VANILJE: Kompot på sommerens hengemte bær - havrecrumble - krystalliseret hvid chokolade - tuille - blomster - hjemmelavet vaniljeis"
    ],
    price: "700 kr. pr. person"
  };
  var WEDDING_REGIONS = [
    {
      id: "copenhagen",
      market: "dk",
      name: "Copenhagen & Zealand",
      chefs: [
        {
          name: "Davide & Aaron",
          avatar: CHEF_IMG + "davide-aaron-avatar.webp",
          big: CHEF_IMG + "davide-aaron-big.webp",
          bigPos: "50% 50%",
          alt: "Oysters on ice with a mignonette",
          menuName: "Italian Style",
          courses: [
            "Snack: Fried pizza with tomatoes sauce, Buffalo mozzarella, fresh truffle and basil.",
            "Forret: Panfried Norwegian Virgin lobster, Brown butter, soya and mirin sauce, dill oil, crispy chips and fresh mikro greens.",
            "Hovedret: Fresh orecchiette pasta, White ragout, truffle, seasonal mushrooms and pecorino cheese on top.",
            "Hovedret: Rio Lucia Teres major Grainfed, cornflakes fried cauliflower, lemon gel, chives emulsion and hazelnut red wine demi-glace. A side of roasted potatoes",
            "Dessert: Milk chocolate Ganache, salty caramel mou, croccante shield, cacao chips, passion fruit gel, dark chocolate crumble and white chocolate Namelaka."
          ],
          price: "800 kr. pr. person"
        },
        {
          name: "Nikolaj",
          avatar: CHEF_IMG + "nikolaj-avatar.webp",
          big: CHEF_IMG + "nikolaj-big.webp",
          bigPos: "50% 50%",
          alt: "A plated main course with micro herbs and a dark sauce",
          menuName: "Den store essentielle oplevelse",
          courses: [
            "SNACK: Puffet havgus med asier og citrontimian",
            "SNACK: Krustade med citron og ørredrogn",
            "SNACK: Tærte med jomfruhummer og marinerede broccolistokke",
            "BRØD: Friskbagt surdejsbrød med pisket smør",
            "FORRET: Saltet kammusling med sennepsurter, fermenteret melon og græskarkerneolie",
            "MELLEMRET: Pocheret kulmule med kantareller, spinat og champagne beurre blanc",
            "HOVEDRET: Oksemørbrad med porrer med saltede pærer og Pedro ximénez",
            "DESSERT: Hindbærsorbet med appelsintagetes og Original Beans Yuna Edel Weiss 33%"
          ],
          price: "1295 kr. pr. person"
        }
      ]
    },
    {
      id: "aarhus",
      market: "dk",
      name: "Aarhus & East Jutland",
      chefs: [
        {
          name: "Mark",
          avatar: CHEF_IMG + "mark-avatar.webp",
          big: CHEF_IMG + "mark-big.webp",
          bigPos: "50% 30%",
          alt: "Chef Mark plating dishes for a large dinner",
          menuName: "Lækker 3 retters menu",
          courses: [
            "Snack: Løg tærte med løgkompot, nye kartofler og gammelknas til snack",
            "Brød: Hjemmebagt brød med smør",
            "Forret: Kylling ballotine med smørstegt Majs, syltet gule beder og kylling sauce til forret.",
            "Hovedret: Rosastegt okse med ærte franchise, variation af gulerod og kraftig trøffelglace."
          ],
          price: "500 kr. pr. person"
        },
        NIKLAS
      ]
    },
    {
      id: "odense",
      market: "dk",
      name: "Odense & Funen",
      chefs: [
        NIKLAS,
        /* MISSING: chef 2 for Odense is Mikkel. The brief gave no link for his
           menu and images ("take menu and images from here"). Placeholder only. */
        {
          name: "Mikkel",
          placeholder: true,
          menuName: "[Menu name]",
          courses: ["[Courses]"],
          price: "[Price]"
        }
      ]
    },
    {
      id: "berlin",
      market: "de",
      name: "Berlin & Brandenburg",
      chefs: [
        {
          name: "Matias Diaz Silva",
          avatar: CHEF_IMG + "matias-avatar.webp",
          big: CHEF_IMG + "matias-big.webp",
          bigPos: "50% 15%",
          alt: "Chef Matias Diaz Silva preparing a whole fish",
          menuName: "EXPERIENCE KLEIN",
          courses: [
            ["INVOLTINI VOM ADLERFISCH", "Rocoto | Süßkartoffel | Koriander | Amalfi-Zitrone"],
            ["KALBSFILET", "Huacatay | Polenta | Aji Amarillo"],
            ["ERDBEERE", "Schokolade aus Perú | Disaronno Amaretto"]
          ],
          price: "ab 145 € pro Person"
        }
      ]
    },
    {
      id: "hamburg",
      market: "de",
      name: "Hamburg & Norddeutschland",
      chefs: [
        {
          name: "Flemming Borgwardt",
          avatar: CHEF_IMG + "flemming-avatar.webp",
          big: CHEF_IMG + "flemming-big.webp",
          bigPos: "50% 20%",
          alt: "Chef Flemming Borgwardt zesting a lime",
          menuName: "Seasonal Menu – 5 Gänge",
          courses: [
            ["AMUSE-BOUCHE", "Confierte Forelle · Gurke · Buttermilch · Dillöl · Forellenrogen / Sauerteigbrot mit Salzbutter"],
            ["LOUP DE MER CARPACCIO", "Buttermilch-Dill · Yuzu · Gurke · Avocado · Radieschen · Brotchip"],
            ["HANDGEMACHTE PASTA", "Parmesan-Tortelli · Kürbis · Salbei · geröstete Kerne"],
            ["BARBARIE-ENTE", "Entenbrust · Sellerie · Balsamico-Kirsche · Endivie · Entenjus"],
            ["ZWETSCHGE", "Zwetschge · Sauerrahm · Mandel · Zimt · Zwetschgensorbet"]
          ],
          price: "ab 220 € pro Person"
        }
      ]
    },
    {
      id: "munich",
      market: "de",
      name: "München & Oberbayern",
      chefs: [
        {
          name: "Juli",
          avatar: CHEF_IMG + "juli-avatar.webp",
          big: CHEF_IMG + "juli-big.webp",
          bigPos: "50% 30%",
          alt: "Chef Juli tossing prawns in a pan",
          menuName: "Eat Different. Gourmet Tasting Menü",
          courses: [
            ["Tuna Tartar", "mit Grapefruit Soja Sauce und Schalotten"],
            ["Mini Auberginen Confit", "auf grünem Spiegel, Limette & Schnittlauchöl"],
            ["Aromatische Entenbrust", "auf Belugalinsen und Blaubeer-Rotwein-Jus"],
            ["Französische Galette", "gefüllt mit saisonalem Obst, Walnüssen & hausgemachtem Ziegenmilchkaramell"]
          ],
          price: "ab 170 € pro Person"
        }
      ]
    },
    {
      id: "rhineland-ruhr",
      market: "de",
      name: "Rheinland & Ruhrgebiet",
      chefs: [
        {
          name: "Jakob",
          avatar: CHEF_IMG + "jakob-avatar.webp",
          big: CHEF_IMG + "jakob-big.webp",
          bigPos: "50% 25%",
          alt: "Chef Jakob plating a dish in a kitchen",
          menuName: "Essenz des Herbstes",
          courses: [
            ["Gang 1", "Kräftige Consomé von Waldpilzen | Steinpilzraviolo | pochierte Royal | Gemüseperlen"],
            ["Gang 2", "Konfiertes Filet vom Skrei | Blattspinat | knuspriges Kartoffelstroh | Schnittlauch Beurre Blanc"],
            ["Gang 3", "Arrosierter Hirschkalbsrücken im Kräutermantel | Wacholderjus | Rotkraut | Rosenkohlblätter"],
            ["Gang 4", "Knuspriger Filoteig | Mousse von dunkler Valrhona Schokolade | Zwetschgen Confit | Sauerrahmeis mit Thymian"]
          ],
          price: "ab 155 € pro Person"
        }
      ]
    },
    {
      id: "rhine-main",
      market: "de",
      name: "Rhein-Main & Rhein-Neckar",
      chefs: [
        {
          name: "Antoine",
          avatar: CHEF_IMG + "antoine-avatar.webp",
          big: CHEF_IMG + "antoine-big.webp",
          bigPos: "50% 50%",
          alt: "Handmade filled pasta in a butter sauce with green asparagus",
          menuName: "Mediterrane Fine-Dining Reise",
          courses: [
            ["Vorspeise", "Oktopus-Kartoffel-Salat"],
            ["Starter", "Hausgemachte Tortellini | Parmesan Sauce | Ricotta | Erbsen | Minze"],
            ["Hauptspeise", "Entenbrust | Kirschsauce | Zucchini-Spaghetti | Püree"],
            ["Dessert", "Antoines Tiramisu"]
          ],
          price: "ab 117 € pro Person"
        }
      ]
    }
  ];
  window.WEDDING_REGIONS = WEDDING_REGIONS;

  /* Market switch: window.MARKET is "all" (default, both markets on one page),
     "dk" or "de". It is set in the head script (?market= test hook; later by
     hostname). Regions of the other market are skipped here and hidden in CSS. */
  var MARKET = window.MARKET || "all";
  var MARKET_LABELS = { dk: "Denmark", de: "Germany" };

  function inMarket(region) {
    return MARKET === "all" || !region || region.market === MARKET;
  }

  function firstRegionInMarket() {
    for (var i = 0; i < WEDDING_REGIONS.length; i++) {
      if (inMarket(WEDDING_REGIONS[i])) return WEDDING_REGIONS[i];
    }
    return WEDDING_REGIONS[0] || null;
  }

  function regionById(id) {
    if (!id) return null;
    var key = String(id).toLowerCase();
    for (var i = 0; i < WEDDING_REGIONS.length; i++) {
      if (WEDDING_REGIONS[i].id === key && inMarket(WEDDING_REGIONS[i])) return WEDDING_REGIONS[i];
    }
    return null;
  }

  function readRegionFromLocation() {
    var params = new URLSearchParams(window.location.search);
    var fromQuery = regionById(params.get("region"));
    if (fromQuery) return { region: fromQuery, titled: true };
    var hash = (window.location.hash || "").replace(/^#/, "");
    var m = hash.match(/^region-([a-z0-9-]+)$/i);
    if (m) {
      var fromHash = regionById(m[1]);
      if (fromHash) return { region: fromHash, titled: true };
    }
    return { region: firstRegionInMarket(), titled: false };
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* A course is either a string ("Snack: text", the label before the first
     colon is set in bold) or [label, text] for the German pages. */
  function chefCourseHtml(course) {
    if (Array.isArray(course)) {
      return "<li><strong>" + escapeHtml(course[0]) + "</strong> " + escapeHtml(course[1]) + "</li>";
    }
    var text = String(course == null ? "" : course);
    var m = text.match(/^([^:]{1,48}:)\s+([\s\S]+)$/);
    if (m) return "<li><strong>" + escapeHtml(m[1]) + "</strong> " + escapeHtml(m[2]) + "</li>";
    return "<li>" + escapeHtml(text) + "</li>";
  }

  function chefCardHtml(chef, region) {
    var placeholder = !chef || chef.placeholder === true;
    var name = (chef && chef.name) || "[Chef name]";
    var attrs = 'class="region-chef-card" data-market="' + escapeHtml(region.market) + '"' + (placeholder ? " data-placeholder" : "");
    var mediaHtml;
    var avatarHtml;
    if (placeholder || !chef.big) {
      mediaHtml = '<div class="region-chef-media is-empty"><span>[Chef photo]</span></div>';
    } else {
      mediaHtml =
        '<div class="region-chef-media"><img src="' + escapeHtml(chef.big) + '" alt="' + escapeHtml(chef.alt || "") + '"' +
        ' loading="lazy" style="object-position:' + escapeHtml(chef.bigPos || "50% 50%") + '"></div>';
    }
    if (placeholder || !chef.avatar) {
      avatarHtml = '<div class="region-chef-photo is-empty" aria-hidden="true">' + escapeHtml(String(name).charAt(0)) + "</div>";
    } else {
      avatarHtml = '<div class="region-chef-photo"><img src="' + escapeHtml(chef.avatar) + '" alt="' + escapeHtml(name) + '" loading="lazy"></div>';
    }
    var courses = (chef && chef.courses) || [];
    return (
      "<article " + attrs + ">" +
        mediaHtml +
        '<div class="region-chef-body">' +
          '<div class="region-chef-head">' +
            avatarHtml +
            "<h3>" + escapeHtml(name) + "</h3>" +
          "</div>" +
          '<p class="region-menu-name">' + escapeHtml((chef && chef.menuName) || "") + "</p>" +
          '<ul class="region-chef-courses">' + courses.map(chefCourseHtml).join("") + "</ul>" +
          '<p class="region-chef-price">' + escapeHtml((chef && chef.price) || "") + "</p>" +
        "</div>" +
      "</article>"
    );
  }

  function initRegionChefs() {
    var root = qs("#region-chefs");
    if (!root) return;
    var pills = qs(".region-pills", root);
    var panels = qs(".region-panels", root);
    var title = qs("#region-chefs-title");
    var hero = qs("#hero-title");
    if (!pills || !panels) return;

    pills.innerHTML = "";
    panels.innerHTML = "";
    var groups = {};
    WEDDING_REGIONS.forEach(function (region, index) {
      var group = groups[region.market];
      if (!group) {
        var wrap = document.createElement("div");
        wrap.className = "region-pill-group";
        wrap.setAttribute("data-market", region.market);
        wrap.setAttribute("role", "presentation");
        var label = document.createElement("span");
        label.className = "region-pill-label";
        label.setAttribute("aria-hidden", "true");
        label.textContent = MARKET_LABELS[region.market] || region.market;
        var row = document.createElement("div");
        row.className = "region-pill-row";
        row.setAttribute("role", "presentation");
        wrap.appendChild(label);
        wrap.appendChild(row);
        pills.appendChild(wrap);
        group = groups[region.market] = row;
      }
      var pill = document.createElement("button");
      pill.type = "button";
      pill.className = "region-pill";
      pill.id = "region-" + region.id;
      pill.setAttribute("data-market", region.market);
      pill.setAttribute("role", "tab");
      pill.setAttribute("aria-controls", "region-panel-" + region.id);
      pill.textContent = region.name;
      pill.addEventListener("click", function () {
        selectRegion(region.id, { titled: true, updateUrl: true, scroll: false });
      });
      group.appendChild(pill);

      var panel = document.createElement("div");
      panel.className = "region-panel";
      panel.id = "region-panel-" + region.id;
      panel.setAttribute("data-market", region.market);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "region-" + region.id);
      panel.hidden = true;
      var track = document.createElement("div");
      track.className = "region-track";
      track.innerHTML = (region.chefs || []).map(function (chef) {
        return chefCardHtml(chef, region);
      }).join("");
      panel.appendChild(track);
      var fallback = document.createElement("div");
      fallback.className = "region-fallback";
      fallback.innerHTML = '<a class="btn btn-green" href="' + CALENDAR_URL + '" target="_blank" rel="noopener noreferrer">Talk to our wedding experts</a>';
      panel.appendChild(fallback);
      panels.appendChild(panel);
    });

    function selectRegion(id, opts) {
      opts = opts || {};
      var region = regionById(id) || firstRegionInMarket();
      if (!region) return;
      WEDDING_REGIONS.forEach(function (item) {
        var pill = qs("#region-" + item.id);
        var panel = qs("#region-panel-" + item.id);
        var on = item.id === region.id;
        if (pill) {
          pill.classList.toggle("is-active", on);
          pill.setAttribute("aria-selected", on ? "true" : "false");
          pill.tabIndex = on ? 0 : -1;
        }
        if (panel) {
          panel.classList.toggle("is-active", on);
          panel.hidden = !on;
        }
      });
      if (title) {
        title.textContent = "Our favourite wedding chefs in " + region.name;
      }
      if (hero) {
        hero.textContent = opts.titled ? "Wedding Catering in " + region.name : DEFAULT_HERO_TITLE;
      }
      if (opts.updateUrl && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          url.searchParams.set("region", region.id);
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        } catch (e) {}
      }
    }

    var initial = readRegionFromLocation();
    if (initial.region) {
      selectRegion(initial.region.id, { titled: initial.titled, updateUrl: false });
    }
    if (!initial.titled && title) {
      /* Default landing: show the first region's chefs, but keep a generic heading
         until a region is chosen or preselected by URL. */
      title.textContent = "Our favourite wedding chefs";
    }

    window.addEventListener("hashchange", function () {
      var next = readRegionFromLocation();
      if (next.region) selectRegion(next.region.id, { titled: next.titled, updateUrl: false });
    });
  }

  function initIncludedCards() {
    qsa("#dabei .iv2-card").forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) return;
        var open = card.classList.contains("is-open");
        qsa("#dabei .iv2-card.is-open").forEach(function (el) {
          if (el !== card) el.classList.remove("is-open");
        });
        card.classList.toggle("is-open", !open);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        if (e.target !== card) return;
        e.preventDefault();
        card.click();
      });
    });
  }

  function initAddonAccordion() {
    qsa(".addon-item .addon-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".addon-item");
        if (!item) return;
        var open = item.classList.contains("is-open");
        var group = item.closest(".iv2-acc");
        if (group) {
          qsa(".addon-item.is-open", group).forEach(function (el) {
            if (el !== item) {
              el.classList.remove("is-open");
              var other = el.querySelector(".addon-row");
              var panel = el.querySelector(".addon-panel");
              if (other) other.setAttribute("aria-expanded", "false");
              if (panel) panel.hidden = true;
            }
          });
        }
        item.classList.toggle("is-open", !open);
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        var panel = item.querySelector(".addon-panel");
        if (panel) panel.hidden = open;
      });
    });
  }

  function init() {
    captureTracking();
    applyGclidToCreateLinks();
    bindFaq();
    setGuests(state.guests, "silent");
    setStep(1);
    renderPreview();

    ["#date", "#location", "#wishes", "#name", "#email", "#phone", "#message", "#hero-date", "#hero-location"].forEach(function (sel) {
      var el = qs(sel);
      if (!el) return;
      el.addEventListener("input", function () {
        if (sel === "#hero-date" || sel === "#hero-location") {
          el.style.borderColor = "";
        }
        if (sel === "#hero-date" && qs("#date")) qs("#date").value = el.value;
        if (sel === "#hero-location" && qs("#location")) qs("#location").value = el.value;
        if (sel === "#date" && qs("#hero-date") && !qs("#hero-date").matches(":focus")) {
          qs("#hero-date").value = el.value;
        }
        if (sel === "#location" && qs("#hero-location") && !qs("#hero-location").matches(":focus")) {
          qs("#hero-location").value = el.value;
        }
        var field = el.closest(".field");
        if (field) field.classList.remove("is-invalid");
        readInputs();
      });
    });

    function incDec(sel, delta) {
      var btn = qs(sel);
      if (!btn) return;
      btn.addEventListener("click", function () {
        setGuests(state.guests + delta);
      });
    }
    incDec("#guests-dec", -1);
    incDec("#guests-inc", 1);
    incDec("#hero-guests-dec", -1);
    incDec("#hero-guests-inc", 1);

    qsa(".chip[data-style]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.style = chip.getAttribute("data-style") || "";
        qsa(".chip[data-style]").forEach(function (c) {
          c.classList.toggle("is-selected", c === chip);
        });
        var field = chip.closest(".field");
        if (field) field.classList.remove("is-invalid");
        renderPreview();
      });
    });

    qsa(".toggle-card[data-tasting]").forEach(function (card) {
      card.addEventListener("click", function () {
        state.tasting = card.getAttribute("data-tasting") || "";
        qsa(".toggle-card[data-tasting]").forEach(function (c) {
          var on = c === card;
          c.classList.toggle("is-selected", on);
          var input = qs("input", c);
          if (input) input.checked = on;
        });
        var field = card.closest(".field");
        if (field) field.classList.remove("is-invalid");
        renderPreview();
      });
    });

    var next = qs("#btn-next");
    if (next) {
      next.addEventListener("click", function () {
        readInputs();
        if (!validateStep(state.step)) return;
        if (state.step < 3) {
          setStep(state.step + 1);
        } else {
          // Hand off to https://chefmade.de/dinings/create
          showHandoffDialog();
        }
      });
    }

    var back = qs("#btn-back");
    if (back) {
      back.addEventListener("click", function () {
        if (state.step > 1) setStep(state.step - 1);
      });
    }

    var form = qs("#wedding-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        readInputs();
        if (!validateStep(3)) {
          setStep(3);
          return;
        }
        showHandoffDialog();
      });
    }

    var close = qs("#handoff-close");
    if (close) {
      close.addEventListener("click", function () {
        var dialog = qs("#handoff-dialog");
        if (dialog && dialog.close) dialog.close();
      });
    }

    var heroNext = qs("#hero-next");
    if (heroNext) {
      heroNext.addEventListener("click", function () {
        syncHeroToForm();
        readInputs();
        if (!validateStep(1)) return;
        setStep(2);
        var target = qs("#anfrage");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    initReviewsStrip();
    initInklusive();
    initEditorialRows();
    initCaseStudy();
    initRegionChefs();
    initIncludedCards();
    initAddonAccordion();
    applyDemo();
    document.documentElement.setAttribute("data-app-ready", "1");
  }

  function safeInit() {
    try { init(); }
    catch (err) {
      try { document.documentElement.setAttribute("data-app-error", String(err && err.message ? err.message : err)); } catch (e) {}
      if (typeof console !== "undefined") console.error(err);
    }
    if (!document.documentElement.getAttribute("data-app-ready")) {
      document.documentElement.setAttribute("data-app-ready", "0");
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", safeInit);
  } else {
    safeInit();
  }
})();
