/* ==========================================================================
   SMART FUZZY SEARCH, SEARCH RESULTS & MOBILE AUTO-SCROLL MODULE
   ========================================================================== */

((App) => {
  const FALLBACK_SEARCH_SYNONYMS = {
    "Starters": "starter starters appetizer kabab kebab grill starter",
    "Soups": "soup soups broth hot soup",
    "Main Course": "main course curry gravy sabzi sabji dinner lunch",
    "Indian Breads": "roti naan bread breads tandoori paratha kulcha chapati",
    "Rice and Biryani": "rice biryani biriyani pulao chawal dum",
    "Chinese Food": "chinese chinees indo chinese hakka noodles manchurian wok",
    "Snacks": "snack snacks pizza samosa fries chaat crispy",
    "Beverages": "drink drinks beverage beverages cold lassi shake tea coffee masala soda",
    "Desserts": "dessert desserts sweet sweets mithai gulab jamun kulfi ice cream",
    "Special Combos": "combo combos thali platter meal box set"
  };

  const MOBILE_SEARCH_MEDIA_QUERY = "(max-width: 767px)";
  let hasAutoScrolledSearch = false;
  let searchScrollRaf = null;
  let keyboardSyncTimer = null;
  let lastAutoScrollAt = 0;

  function getCategorySynonyms(category) {
    if (Array.isArray(window.MENU_CATEGORIES)) {
      const catMeta = window.MENU_CATEGORIES.find((c) => c && c.name === category);
      if (catMeta && catMeta.searchSynonyms) return catMeta.searchSynonyms;
    }
    return FALLBACK_SEARCH_SYNONYMS[category] || "";
  }

  function normalizeSearchText(str) {
    return String(str || "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/ज़/g, "ज")
      .replace(/फ़/g, "फ")
      .replace(/क़/g, "क")
      .replace(/ड़/g, "ड")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function canonicalizeSearchWord(word) {
    let w = String(word || "")
      .replace(/ph/g, "f")
      .replace(/ck/g, "k")
      .replace(/chh/g, "ch")
      .replace(/iy/g, "i")
      .replace(/y/g, "i")
      .replace(/oo/g, "o")
      .replace(/ee/g, "e")
      .replace(/(.)\1+/g, "$1");
    if (w.length > 4 && w.endsWith("e")) {
      w = w.slice(0, -1);
    }
    return w;
  }

  function damerauLevenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;

    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + cost);
        }
        dp[i][j] = val;
      }
    }
    return dp[m][n];
  }

  function scoreTokenAgainstWord(qTok, cTok, weight) {
    if (!qTok || !cTok) return 0;
    if (cTok === qTok) return 100 * weight;
    if (cTok.startsWith(qTok)) return 75 * weight;
    if (qTok.length >= 2 && cTok.includes(qTok)) return 56 * weight;

    const cq = canonicalizeSearchWord(qTok);
    const cc = canonicalizeSearchWord(cTok);
    if (cq && cc) {
      if (cc === cq) return 68 * weight;
      if (cq.length >= 3 && cc.startsWith(cq)) return 52 * weight;
    }

    if (qTok.length >= 3 && cTok.length >= 3) {
      const maxDist = qTok.length >= 6 ? 2 : 1;
      const distFull = damerauLevenshtein(qTok, cTok);
      if (distFull <= maxDist) {
        return (distFull === 1 ? 48 : 34) * weight;
      }
      if (cTok.length > qTok.length) {
        const prefixDist = damerauLevenshtein(qTok, cTok.slice(0, qTok.length));
        if (prefixDist <= 1) {
          return 36 * weight;
        }
      }
      if (cq.length >= 3 && cc.length >= 3) {
        const canonDist = damerauLevenshtein(cq, cc);
        if (canonDist <= 1) {
          return 42 * weight;
        }
      }
    }
    return 0;
  }

  function scoreDishForSearch(item, normQuery, queryTokens) {
    const hiCategories = (App.language.TRANSLATIONS.hi && App.language.TRANSLATIONS.hi.categories) || {};
    const customCatHi = Array.isArray(window.MENU_CATEGORIES)
      ? (window.MENU_CATEGORIES.find((c) => c && c.name === item.category)?.nameHi || "")
      : "";

    const nameEn = normalizeSearchText(item.name);
    const nameHi = normalizeSearchText(item.nameHi);
    const catEn = normalizeSearchText(item.category);
    const catHi = normalizeSearchText(customCatHi || hiCategories[item.category] || "");
    const descEn = normalizeSearchText(item.description);
    const descHi = normalizeSearchText(item.descriptionHi);
    const syn = normalizeSearchText(getCategorySynonyms(item.category));

    let totalScore = 0;
    if (nameEn.includes(normQuery) || nameHi.includes(normQuery)) {
      totalScore += 150;
    }

    const wordPools = [
      { words: nameEn.split(" ").filter(Boolean), weight: 1.0 },
      { words: nameHi.split(" ").filter(Boolean), weight: 1.0 },
      { words: catEn.split(" ").filter(Boolean), weight: 0.78 },
      { words: catHi.split(" ").filter(Boolean), weight: 0.78 },
      { words: syn.split(" ").filter(Boolean), weight: 0.72 },
      { words: descEn.split(" ").filter(Boolean), weight: 0.5 },
      { words: descHi.split(" ").filter(Boolean), weight: 0.5 }
    ];

    let matchedTokenCount = 0;
    for (const qTok of queryTokens) {
      let bestForToken = 0;
      for (const pool of wordPools) {
        for (const word of pool.words) {
          const s = scoreTokenAgainstWord(qTok, word, pool.weight);
          if (s > bestForToken) bestForToken = s;
        }
      }
      if (bestForToken > 0) {
        matchedTokenCount += 1;
        totalScore += bestForToken;
      }
    }

    if (queryTokens.length > 1 && matchedTokenCount < queryTokens.length) {
      if (matchedTokenCount === 0) return 0;
      totalScore = totalScore * (matchedTokenCount / queryTokens.length) * 0.45;
    }

    if (matchedTokenCount === 0 && totalScore === 0) return 0;
    if (item.available) totalScore += 5;
    return totalScore;
  }

  function searchMenuSmart(rawQuery) {
    const normQuery = normalizeSearchText(rawQuery);
    if (!normQuery) return [];
    const queryTokens = normQuery.split(" ").filter(Boolean);
    if (queryTokens.length === 0) return [];

    return (App.config.menu || [])
      .filter((item) => {
        if (App.state.dietFilter === "veg" && item.veg === false) return false;
        if (App.state.dietFilter === "nonveg" && item.veg !== false) return false;
        return true;
      })
      .map((item) => ({ item, score: scoreDishForSearch(item, normQuery, queryTokens) }))
      .filter((entry) => entry.score >= 20)
      .sort((a, b) => b.score - a.score || a.item.id - b.item.id)
      .map((entry) => entry.item);
  }

  function trackSearchKeyword(rawQuery) {
    const norm = normalizeSearchText(rawQuery);
    if (norm.length < 2 || App.state.lastTrackedSearchQuery === norm) return;
    App.state.lastTrackedSearchQuery = norm;

    try {
      const existingRaw = App.utils.safeStorageGet(window.localStorage, App.constants.SEARCH_STATS_KEY);
      const parsed = existingRaw ? JSON.parse(existingRaw) : null;
      const stats = parsed && typeof parsed === "object" && parsed.keywords && typeof parsed.keywords === "object"
        ? parsed
        : { keywords: {}, totalSearches: 0, updatedAt: 0 };

      const prev = stats.keywords[norm] && typeof stats.keywords[norm] === "object"
        ? stats.keywords[norm]
        : { count: 0, lastSearchedAt: 0 };
      stats.keywords[norm] = {
        count: (Number(prev.count) || 0) + 1,
        lastSearchedAt: Date.now()
      };
      stats.totalSearches = (Number(stats.totalSearches) || 0) + 1;
      stats.updatedAt = Date.now();
      App.utils.safeStorageSet(window.localStorage, App.constants.SEARCH_STATS_KEY, JSON.stringify(stats));
    } catch (err) {
      // Ignore storage quota / restricted storage environments
    }
  }

  function scheduleSearchTracking(rawQuery) {
    if (App.state.searchTrackTimer) {
      clearTimeout(App.state.searchTrackTimer);
      App.state.searchTrackTimer = null;
    }
    const norm = normalizeSearchText(rawQuery);
    if (norm.length < 2) {
      if (!norm) App.state.lastTrackedSearchQuery = "";
      return;
    }
    App.state.searchTrackTimer = setTimeout(() => {
      trackSearchKeyword(rawQuery);
      App.state.searchTrackTimer = null;
    }, 650);
  }

  function renderSearchResults() {
    const t = App.language.t;
    const section = document.getElementById("search-results-section");
    const grid = document.getElementById("search-results-grid");
    const emptyEl = document.getElementById("search-results-empty");
    const countEl = document.getElementById("search-results-count");
    const titleEl = document.getElementById("search-results-title");
    const eyebrowEl = section?.querySelector(".editorial-eyebrow");
    if (!section || !grid || !emptyEl) return;

    const trimmed = App.state.searchQuery.trim();
    const hasCategory = Boolean(App.state.activeCategory && App.state.activeCategory !== "All");
    const wasVisible = !section.classList.contains("hidden");
    const prevScrollY = window.scrollY;
    grid.replaceChildren();

    if (!trimmed && !hasCategory) {
      section.classList.add("hidden");
      emptyEl.classList.add("hidden");
      if (countEl) countEl.textContent = `0 ${t("dishesUnit")}`;
      if (wasVisible && prevScrollY > 0 && window.scrollY === 0) {
        const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.min(prevScrollY, maxScrollY), behavior: "instant" });
      }
      return;
    }

    section.classList.remove("hidden");
    if (eyebrowEl) {
      eyebrowEl.textContent = trimmed ? t("searchResultsEyebrow") : t("categoryResultsEyebrow");
    }

    let matches = [];
    if (trimmed) {
      matches = searchMenuSmart(trimmed);
      if (titleEl) {
        titleEl.textContent = `${t("searchResultsTitle")}: "${trimmed}"`;
      }
    } else {
      matches = (App.config.menu || []).filter((item) => {
        if (item.category !== App.state.activeCategory) return false;
        if (App.state.dietFilter === "veg" && item.veg === false) return false;
        if (App.state.dietFilter === "nonveg" && item.veg !== false) return false;
        return true;
      });
      if (titleEl) {
        titleEl.textContent = App.language.tCategory(App.state.activeCategory);
      }
    }

    if (countEl) {
      countEl.textContent = `${matches.length} ${t("dishesUnit")}`;
    }

    if (matches.length === 0) {
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    const frag = document.createDocumentFragment();
    const isOddCount = matches.length % 2 === 1;
    matches.forEach((item, idx) => {
      const card = App.menu.createDishCard(item);
      if (isOddCount && idx === matches.length - 1) {
        card.classList.add("is-odd-full-row");
      }
      frag.appendChild(card);
    });
    grid.replaceChildren(frag);
  }

  function clearSearchQuery() {
    resetMobileSearchScrollState();
    const searchInput = document.getElementById("menu-search");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    if (App.state.searchTrackTimer) {
      clearTimeout(App.state.searchTrackTimer);
      App.state.searchTrackTimer = null;
    }
    App.state.searchQuery = "";
    App.state.lastTrackedSearchQuery = "";
    if (searchInput) searchInput.value = "";
    if (clearSearchBtn) clearSearchBtn.classList.add("hidden");
    renderSearchResults();
  }

  function clearActiveResultsSelection() {
    App.state.activeCategory = "All";
    clearSearchQuery();
    App.filters.renderCategoryTabs();
  }

  /* ========================================================================
     MOBILE SEARCH AUTO-SCROLL (NON-EMPTY QUERIES ONLY, NEVER ON CLEAR)
     ======================================================================== */

  function isMobileSearchViewport() {
    return typeof window.matchMedia === "function"
      ? window.matchMedia(MOBILE_SEARCH_MEDIA_QUERY).matches
      : window.innerWidth <= 767;
  }

  function cancelPendingMobileSearchScroll() {
    if (searchScrollRaf !== null) {
      window.cancelAnimationFrame(searchScrollRaf);
      searchScrollRaf = null;
    }
    if (keyboardSyncTimer !== null) {
      clearTimeout(keyboardSyncTimer);
      keyboardSyncTimer = null;
    }
  }

  function resetMobileSearchScrollState() {
    hasAutoScrolledSearch = false;
    cancelPendingMobileSearchScroll();
  }

  function scrollMobileSearchBelowHeader(searchInput) {
    if (!isMobileSearchViewport() || !searchInput) return;
    if (searchInput.value.trim().length === 0) return;

    const header = document.getElementById("table-banner");
    const headerRect = header ? header.getBoundingClientRect() : null;
    const headerHeight = headerRect && headerRect.height > 0 ? headerRect.height : 0;
    const searchBox = searchInput.closest(".search-box") || searchInput;
    const searchRect = searchBox.getBoundingClientRect();
    const desiredTop = headerHeight + 8;

    if (Math.abs(searchRect.top - desiredTop) <= 6) return;

    const targetY = Math.max(0, Math.round(searchRect.top + window.scrollY - desiredTop));
    const prefersReduced = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: targetY,
      behavior: prefersReduced ? "auto" : "smooth"
    });
  }

  function triggerMobileSearchAutoScroll(searchInput) {
    if (!isMobileSearchViewport() || !searchInput) return;
    // Never auto-scroll when the search box is empty or cleared
    if (searchInput.value.trim().length === 0) {
      resetMobileSearchScrollState();
      return;
    }
    if (hasAutoScrolledSearch) return;

    hasAutoScrolledSearch = true;
    lastAutoScrollAt = Date.now();
    cancelPendingMobileSearchScroll();
    searchScrollRaf = window.requestAnimationFrame(() => {
      searchScrollRaf = null;
      scrollMobileSearchBelowHeader(searchInput);
    });
  }

  function bindMobileKeyboardViewportGuard(searchInput) {
    if (!window.visualViewport || !searchInput) return;
    let prevViewportHeight = window.visualViewport.height;
    window.visualViewport.addEventListener("resize", () => {
      const nextViewportHeight = window.visualViewport.height;
      const keyboardOpened = nextViewportHeight < prevViewportHeight - 40;
      prevViewportHeight = nextViewportHeight;

      if (
        keyboardOpened &&
        isMobileSearchViewport() &&
        hasAutoScrolledSearch &&
        document.activeElement === searchInput &&
        searchInput.value.trim().length > 0 &&
        Date.now() - lastAutoScrollAt < 900
      ) {
        if (keyboardSyncTimer !== null) clearTimeout(keyboardSyncTimer);
        keyboardSyncTimer = setTimeout(() => {
          keyboardSyncTimer = null;
          if (
            isMobileSearchViewport() &&
            document.activeElement === searchInput &&
            searchInput.value.trim().length > 0
          ) {
            scrollMobileSearchBelowHeader(searchInput);
          }
        }, 120);
      }
    }, { passive: true });
  }

  App.search = {
    normalizeSearchText,
    searchMenuSmart,
    trackSearchKeyword,
    scheduleSearchTracking,
    renderSearchResults,
    clearSearchQuery,
    clearActiveResultsSelection,
    resetMobileSearchScrollState,
    triggerMobileSearchAutoScroll,
    bindMobileKeyboardViewportGuard
  };
})(window.RestaurantApp = window.RestaurantApp || {});
