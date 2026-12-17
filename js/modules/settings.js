/* ==========================================================================
   SETTINGS, RUNTIME STATE, OPERATING HOURS & TABLE IDENTIFICATION MODULE
   ========================================================================== */

((App) => {
  const CONSTANTS = {
    ADMIN_SETTINGS_KEY: "qr_restaurant_settings_v1",
    CART_KEY_PREFIX: "qr_restaurant_cart_v2:",
    SESSION_ID_KEY: "qr_restaurant_session_id",
    FEEDBACK_KEY: "qr_restaurant_feedback_v1",
    LANG_KEY: "qr_restaurant_lang_v1",
    SEARCH_STATS_KEY: "qr_restaurant_search_stats_v1",
    CART_MAX_AGE_MS: 12 * 60 * 60 * 1000,
    MAX_SETTINGS_TABLES: 100,
    ORDER_SOURCE: {
      QR_SCAN: "Table QR Scan",
      DIRECT_VISIT: "Direct Visit"
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function round2(num) {
    return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
  }

  function sanitizePhoneDigits(phone) {
    return String(phone || "").replace(/\D/g, "");
  }

  function safeStorageGet(storage, key) {
    try {
      return storage ? storage.getItem(key) : null;
    } catch (err) {
      return null;
    }
  }

  function safeStorageSet(storage, key, val) {
    try {
      if (storage) storage.setItem(key, val);
    } catch (err) {
      // Ignore storage quota or private-mode failures
    }
  }

  function safeStorageRemove(storage, key) {
    try {
      if (storage) storage.removeItem(key);
    } catch (err) {
      // Ignore
    }
  }

  function getOrCreateSessionId() {
    let existing = safeStorageGet(window.sessionStorage, CONSTANTS.SESSION_ID_KEY);
    if (!existing) {
      const rand = Math.random().toString(36).slice(2, 8);
      existing = `sess_${Date.now().toString(36)}_${rand}`;
      safeStorageSet(window.sessionStorage, CONSTANTS.SESSION_ID_KEY, existing);
    }
    return existing;
  }

  function toWebpAssetPath(src) {
    const clean = String(src || "").trim();
    if (!/^assets\/.+\.(jpg|jpeg|png)$/i.test(clean)) return "";
    return clean.replace(/\.(jpg|jpeg|png)$/i, ".webp");
  }

  function wrapWithWebpPicture(img, src) {
    const webpSrc = toWebpAssetPath(src);
    if (!webpSrc) return img;
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    source.srcset = webpSrc;
    source.type = "image/webp";
    picture.appendChild(source);
    picture.appendChild(img);
    return picture;
  }

  function buildBaseConfig() {
    const base = deepClone(window.RESTAURANT_CONFIG || {});
    base.menu = deepClone(window.MENU_ITEMS || []);
    return base;
  }

  App.constants = CONSTANTS;
  App.config = buildBaseConfig();
  App.state = {
    sessionId: "",
    tableSelection: null,
    orderSource: CONSTANTS.ORDER_SOURCE.DIRECT_VISIT,
    orderType: "DINE_IN",
    lang: "en",
    activeCategory: "All",
    searchQuery: "",
    searchTrackTimer: null,
    lastTrackedSearchQuery: "",
    dietFilter: "all",
    cart: new Map(),
    clientRefCode: "",
    customerName: "",
    isSubmittingOrder: false,
    appliedCoupon: null,
    toastTimer: null,
    lastPreparedWhatsAppUrl: "",
    lastPreparedMessage: "",
    lastOrderSnapshot: null,
    settingsUnlocked: false,
    generatedQrItems: [],
    customizingDishId: null,
    customizingQty: 1,
    ratings: { food: 0, service: 0, overall: 0 },
    isSubmittingFeedback: false,
    confirmCallback: null
  };

  App.utils = {
    deepClone,
    round2,
    sanitizePhoneDigits,
    safeStorageGet,
    safeStorageSet,
    safeStorageRemove,
    getOrCreateSessionId,
    toWebpAssetPath,
    wrapWithWebpPicture
  };

  function loadEffectiveSettings() {
    App.config = buildBaseConfig();
    const raw = safeStorageGet(window.localStorage, CONSTANTS.ADMIN_SETTINGS_KEY);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      ["restaurantName", "tagline", "phoneNumber", "whatsappNumber", "upiId", "address"].forEach((key) => {
        if (typeof saved[key] === "string" && saved[key].trim() !== "") {
          App.config[key] = saved[key].trim();
        }
      });
      if (
        typeof saved.totalTables === "number" &&
        saved.totalTables >= 1 &&
        saved.totalTables <= CONSTANTS.MAX_SETTINGS_TABLES
      ) {
        App.config.totalTables = Math.floor(saved.totalTables);
      }
      if (saved.restaurantStatus && typeof saved.restaurantStatus === "object") {
        App.config.restaurantStatus = Object.assign({}, App.config.restaurantStatus, saved.restaurantStatus);
        App.config.openingTime = App.config.restaurantStatus.openingTime || App.config.openingTime;
        App.config.closingTime = App.config.restaurantStatus.closingTime || App.config.closingTime;
      }
      if (Array.isArray(saved.socialLinks)) {
        App.config.socialLinks = saved.socialLinks;
      }
    } catch (err) {
      // Ignore malformed local settings
    }
  }

  function saveEffectiveSettings() {
    const cfg = App.config;
    const payload = {
      restaurantName: cfg.restaurantName,
      tagline: cfg.tagline,
      phoneNumber: cfg.phoneNumber,
      whatsappNumber: cfg.whatsappNumber,
      upiId: cfg.upiId,
      address: cfg.address,
      totalTables: cfg.totalTables,
      restaurantStatus: cfg.restaurantStatus,
      socialLinks: cfg.socialLinks
    };
    safeStorageSet(window.localStorage, CONSTANTS.ADMIN_SETTINGS_KEY, JSON.stringify(payload));
  }

  function formatTime12Hour(time24) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(time24 || "").trim());
    if (!match) return time24;
    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const suffix = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${suffix}`;
  }

  function parseMinutes(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || "").trim());
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function isRestaurantOpenNow(openingTime, closingTime, nowDate = new Date()) {
    const openMinutes = parseMinutes(openingTime);
    const closeMinutes = parseMinutes(closingTime);
    if (openMinutes === null || closeMinutes === null) return true;

    const currentMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
    if (closeMinutes > openMinutes) {
      return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
    }
    return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  }

  function getOrderingAvailability(nowDate = new Date()) {
    const cfg = App.config;
    const statusCfg = cfg.restaurantStatus || {};
    const openT = statusCfg.openingTime || cfg.openingTime;
    const closeT = statusCfg.closingTime || cfg.closingTime;
    const isWithinHours = statusCfg.enabled === false ? true : isRestaurantOpenNow(openT, closeT, nowDate);
    const manualOk = statusCfg.manualOrderingEnabled !== false;
    const canOrder = isWithinHours && manualOk;

    let nextOpeningText = "";
    if (!isWithinHours) {
      const openMin = parseMinutes(openT);
      const currMin = nowDate.getHours() * 60 + nowDate.getMinutes();
      const openFormatted = formatTime12Hour(openT);
      const when = openMin !== null && currMin < openMin ? "today" : "tomorrow";
      const whenHi = when === "today" ? "आज" : "कल";
      nextOpeningText = App.state.lang === "hi"
        ? `अगला खुलने का समय: ${whenHi} ${openFormatted}`
        : `Next opening: ${when} at ${openFormatted}`;
    } else if (!manualOk) {
      nextOpeningText = App.state.lang === "hi"
        ? "ऑनलाइन ऑर्डरिंग अस्थायी रूप से रुकी हुई है।"
        : "Ordering is temporarily paused by the restaurant.";
    }

    return { isOpen: isWithinHours, manualOk, canOrder, nextOpeningText, openT, closeT };
  }

  function getOrderSource() {
    return App.state.tableSelection !== null
      ? CONSTANTS.ORDER_SOURCE.QR_SCAN
      : CONSTANTS.ORDER_SOURCE.DIRECT_VISIT;
  }

  function getTableDisplayLabel() {
    if (App.state.tableSelection === null) return "Not Assigned";
    return `${App.language.t("tableLabelPrefix")} ${App.state.tableSelection}`;
  }

  function getTableBannerLabel() {
    if (App.state.tableSelection === null) return "Table: Not Assigned";
    return `${App.language.t("tableNoPrefix")} ${App.state.tableSelection}`;
  }

  function parseTableFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const rawTable = params.get("table");

    if (rawTable === null || rawTable.trim() === "") {
      return { valid: true, table: null, orderSource: CONSTANTS.ORDER_SOURCE.DIRECT_VISIT, warning: "" };
    }

    const trimmed = rawTable.trim();
    const isStrictPositiveInt = /^[1-9]\d*$/.test(trimmed);
    const parsed = isStrictPositiveInt ? parseInt(trimmed, 10) : NaN;

    if (!isStrictPositiveInt || Number.isNaN(parsed) || parsed < 1 || parsed > App.config.totalTables) {
      return {
        valid: false,
        table: null,
        orderSource: CONSTANTS.ORDER_SOURCE.DIRECT_VISIT,
        warning: `Invalid table number ("${trimmed}") in URL. Table is Not Assigned (Direct Visit).`
      };
    }

    return { valid: true, table: parsed, orderSource: CONSTANTS.ORDER_SOURCE.QR_SCAN, warning: "" };
  }

  function renderTableBanner() {
    const cfg = App.config;
    const banner = document.getElementById("table-banner");
    const statusText = document.getElementById("table-status-text");
    const bannerLogo = document.getElementById("banner-logo");
    const bannerBrand = document.getElementById("banner-restaurant-name");
    if (!banner || !statusText) return;

    if (bannerLogo) {
      bannerLogo.src = cfg.logo;
      bannerLogo.alt = `${cfg.restaurantName} logo`;
    }
    if (bannerBrand) {
      bannerBrand.textContent = cfg.restaurantName;
    }

    statusText.textContent = getTableBannerLabel();
    const heroTablePill = document.getElementById("hero-table-pill");
    if (heroTablePill) {
      heroTablePill.textContent = App.state.tableSelection !== null ? getTableDisplayLabel() : "Table: Not Assigned";
    }
    banner.classList.toggle("is-table-assigned", App.state.tableSelection !== null);
  }

  function showTableWarning(message) {
    const warningEl = document.getElementById("table-warning");
    const textEl = document.getElementById("table-warning-text");
    if (!warningEl || !textEl) return;
    if (!message) {
      warningEl.classList.add("hidden");
      return;
    }
    textEl.textContent = message;
    warningEl.classList.remove("hidden");
  }

  function renderHeaderAndFooter() {
    const cfg = App.config;
    const t = App.language.t;
    document.title = `${cfg.restaurantName} | Premium Indian & Indo-Chinese Restaurant`;

    const logoImg = document.getElementById("restaurant-logo");
    if (logoImg) {
      logoImg.src = cfg.logo;
      logoImg.alt = `${cfg.restaurantName} logo`;
    }
    const footerLogoImg = document.getElementById("footer-logo");
    if (footerLogoImg) {
      footerLogoImg.src = cfg.logo;
      footerLogoImg.alt = `${cfg.restaurantName} Logo`;
    }

    document.getElementById("restaurant-name").textContent = cfg.restaurantName;
    document.getElementById("restaurant-tagline").textContent = cfg.tagline;
    document.getElementById("restaurant-address").textContent = cfg.address;

    const avail = getOrderingAvailability();
    const hoursFormatted = `${formatTime12Hour(avail.openT)} – ${formatTime12Hour(avail.closeT)}`;
    document.getElementById("restaurant-hours").textContent = hoursFormatted;

    const statusBadge = document.getElementById("open-status-badge");
    statusBadge.textContent = avail.isOpen ? t("openNow") : t("closedNow");
    statusBadge.classList.toggle("status-open", avail.isOpen);
    statusBadge.classList.toggle("status-closed", !avail.isOpen);

    const bannerStatus = document.getElementById("banner-status-badge");
    if (bannerStatus) {
      bannerStatus.textContent = avail.isOpen ? t("openShort") : t("closedShort");
      bannerStatus.classList.toggle("status-open", avail.isOpen);
      bannerStatus.classList.toggle("status-closed", !avail.isOpen);
    }

    const nextOpeningEl = document.getElementById("next-opening-info");
    const closedBanner = document.getElementById("ordering-closed-banner");
    const closedText = document.getElementById("ordering-closed-text");

    if (!avail.canOrder) {
      nextOpeningEl.textContent = avail.nextOpeningText;
      nextOpeningEl.classList.remove("hidden");
      closedText.textContent = App.state.lang === "hi"
        ? `रेस्टोरेंट अभी बंद है या ऑर्डरिंग रुकी हुई है। ${avail.nextOpeningText}`
        : `Ordering is currently unavailable. ${avail.nextOpeningText}`;
      closedBanner.classList.remove("hidden");
    } else {
      nextOpeningEl.classList.add("hidden");
      closedBanner.classList.add("hidden");
    }

    const telHref = `tel:${cfg.phoneNumber}`;
    const waDigits = sanitizePhoneDigits(cfg.whatsappNumber);
    const waContactHref = `https://wa.me/${waDigits}`;

    document.getElementById("call-btn").href = telHref;
    document.getElementById("maps-btn").href = cfg.googleMapsUrl;
    document.getElementById("whatsapp-contact-btn").href = waContactHref;

    const infoName = document.getElementById("info-restaurant-name");
    if (infoName) infoName.textContent = cfg.restaurantName;
    const infoAddr = document.getElementById("info-address");
    if (infoAddr) infoAddr.textContent = cfg.address;
    const infoHours = document.getElementById("info-hours");
    if (infoHours) infoHours.textContent = hoursFormatted;
    const infoStatus = document.getElementById("info-status-pill");
    if (infoStatus) {
      infoStatus.textContent = avail.isOpen ? t("openShort") : t("closedShort");
      infoStatus.classList.toggle("status-open", avail.isOpen);
      infoStatus.classList.toggle("status-closed", !avail.isOpen);
    }
    const infoCall = document.getElementById("info-call-link");
    if (infoCall) infoCall.href = telHref;
    const infoWa = document.getElementById("info-whatsapp-link");
    if (infoWa) infoWa.href = waContactHref;
    const infoMaps = document.getElementById("info-maps-link");
    if (infoMaps) infoMaps.href = cfg.googleMapsUrl;

    const menuTotalBadge = document.getElementById("menu-total-count");
    if (menuTotalBadge) {
      menuTotalBadge.textContent = `${cfg.menu.length} ${t("dishesUnit")}`;
    }

    document.getElementById("footer-restaurant-name").textContent = cfg.restaurantName;
    document.getElementById("footer-tagline").textContent = cfg.tagline;
    document.getElementById("footer-address").textContent = cfg.address;
    document.getElementById("footer-hours").textContent = `${hoursFormatted}`;
    document.getElementById("footer-call-link").href = telHref;
    const phoneDisplay = document.getElementById("footer-phone-display");
    if (phoneDisplay) phoneDisplay.textContent = cfg.phoneNumber;
    document.getElementById("footer-whatsapp-link").href = waContactHref;
    document.getElementById("footer-maps-link").href = cfg.googleMapsUrl;

    const socialSection = document.getElementById("footer-social-section");
    const socialContainer = document.getElementById("footer-social-links");
    socialContainer.replaceChildren();
    let renderedSocialCount = 0;
    (cfg.socialLinks || []).forEach((social) => {
      const cleanUrl = String(social?.url || "").trim();
      if (!/^https?:\/\//i.test(cleanUrl)) return;
      const link = document.createElement("a");
      link.href = cleanUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "social-link";
      link.textContent = social.label;
      socialContainer.appendChild(link);
      renderedSocialCount += 1;
    });
    if (socialSection) {
      socialSection.classList.toggle("hidden", renderedSocialCount === 0);
    }

    const year = new Date().getFullYear();
    document.getElementById("footer-copyright").textContent =
      `© ${year} ${cfg.restaurantName}. All rights reserved.`;
  }

  function syncStickyOffsets() {
    const banner = document.getElementById("table-banner");
    const nav = document.querySelector(".category-nav-wrapper");
    if (banner && nav) {
      nav.style.top = `${banner.offsetHeight}px`;
    }
  }

  App.settings = {
    loadEffectiveSettings,
    saveEffectiveSettings,
    formatTime12Hour,
    getOrderingAvailability,
    getOrderSource,
    getTableDisplayLabel,
    getTableBannerLabel,
    parseTableFromUrl,
    renderTableBanner,
    showTableWarning,
    renderHeaderAndFooter,
    syncStickyOffsets
  };
})(window.RestaurantApp = window.RestaurantApp || {});
