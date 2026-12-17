/* ==========================================================================
   MAIN APPLICATION COORDINATOR & BOOTSTRAP
   Orchestrates toast/confirm UI, history navigation, event wiring, and startup.
   ========================================================================== */

((App) => {
  /* ------------------------------------------------------------------------
     Toast & Confirmation Dialog UI
     ------------------------------------------------------------------------ */

  function hideToast() {
    const toast = document.getElementById("toast-notification");
    if (toast) toast.classList.add("hidden");
    if (App.state.toastTimer) {
      clearTimeout(App.state.toastTimer);
      App.state.toastTimer = null;
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast-notification");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    if (App.state.toastTimer) clearTimeout(App.state.toastTimer);
    App.state.toastTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
  }

  function openConfirmDialog(title, message, onConfirm, okLabel = "Confirm", options = {}) {
    const modal = document.getElementById("confirm-modal");
    if (!modal) {
      onConfirm();
      return;
    }
    document.getElementById("confirm-modal-title").textContent = title;
    document.getElementById("confirm-modal-message").textContent = message;
    document.getElementById("confirm-ok-btn").textContent = okLabel;
    App.state.confirmCallback = onConfirm;
    modal.classList.remove("hidden");
    if (!options.skipHistory) {
      pushNavState({ kind: "confirm" });
    }
  }

  function closeConfirmDialog(accepted = false, options = {}) {
    const modal = document.getElementById("confirm-modal");
    if (modal) modal.classList.add("hidden");
    const cb = App.state.confirmCallback;
    App.state.confirmCallback = null;
    if (accepted && typeof cb === "function") cb();
    if (!options.skipHistory && getCurrentNavKind() === "confirm") {
      unwindNavKinds(["confirm"]);
    }
  }

  App.ui = {
    hideToast,
    showToast,
    openConfirmDialog,
    closeConfirmDialog
  };

  /* ------------------------------------------------------------------------
     Mobile App-Like Back Navigation, Keyboard Shortcuts & Exit Confirmation
     ------------------------------------------------------------------------ */

  const navManager = {
    initialized: false,
    stack: [],
    currentIndex: 0,
    pendingGo: false,
    pendingTargetNavId: null,
    pendingTimer: null,
    afterPopQueue: [],
    allowingExit: false
  };

  function writeHistoryState(method, stateObj) {
    const url = window.location.href;
    try {
      window.history[method](stateObj, "", url);
    } catch (err) {
      try {
        window.history[method](stateObj, "");
      } catch (innerErr) {
        // Ignore restricted history API environments
      }
    }
  }

  function isFeedbackPanelExpanded() {
    const body = document.getElementById("feedback-panel-body");
    return Boolean(body && !body.classList.contains("hidden"));
  }

  function getActiveSettingsTab() {
    const activeBtn = document.querySelector(".settings-tab.active");
    return activeBtn?.dataset?.settingsTab || "qr";
  }

  function createNavSnapshot(overrides = {}) {
    return {
      kind: overrides.kind || "root",
      category: overrides.category !== undefined ? overrides.category : (App.state.activeCategory || "All"),
      searchQuery: overrides.searchQuery !== undefined ? overrides.searchQuery : (App.state.searchQuery || ""),
      dietFilter: overrides.dietFilter !== undefined ? overrides.dietFilter : (App.state.dietFilter || "all"),
      dishId: overrides.dishId !== undefined ? overrides.dishId : (App.state.customizingDishId || null),
      feedbackOpen: overrides.feedbackOpen !== undefined ? overrides.feedbackOpen : isFeedbackPanelExpanded(),
      settingsView: overrides.settingsView !== undefined
        ? overrides.settingsView
        : (App.state.settingsUnlocked ? "qr" : "auth"),
      settingsTab: overrides.settingsTab !== undefined ? overrides.settingsTab : getActiveSettingsTab()
    };
  }

  function isSameSnapshot(a, b) {
    if (!a || !b) return false;
    return a.kind === b.kind &&
      a.category === b.category &&
      a.searchQuery === b.searchQuery &&
      a.dietFilter === b.dietFilter &&
      a.dishId === b.dishId &&
      Boolean(a.feedbackOpen) === Boolean(b.feedbackOpen) &&
      a.settingsView === b.settingsView &&
      a.settingsTab === b.settingsTab;
  }

  function getCurrentNavEntry() {
    return navManager.stack[navManager.currentIndex] || null;
  }

  function getCurrentNavKind() {
    return getCurrentNavEntry()?.snapshot?.kind || "exit-guard";
  }

  function flushAfterPopQueue() {
    if (navManager.pendingTimer) {
      clearTimeout(navManager.pendingTimer);
      navManager.pendingTimer = null;
    }
    navManager.pendingGo = false;
    navManager.pendingTargetNavId = null;

    const queued = navManager.afterPopQueue.splice(0, navManager.afterPopQueue.length);
    queued.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        // Ignore queued nav error
      }
    });
  }

  function scheduleNavTask(fn) {
    if (navManager.pendingGo) {
      navManager.afterPopQueue.push(fn);
      return;
    }
    fn();
  }

  function ensureRootEntry() {
    if (!navManager.initialized) return;
    if (navManager.pendingGo) return;
    if (navManager.currentIndex > 0) return;

    const rootSnap = createNavSnapshot({
      kind: "root",
      category: "All",
      searchQuery: "",
      dietFilter: "all",
      dishId: null,
      feedbackOpen: false,
      settingsView: "auth",
      settingsTab: "qr"
    });
    navManager.stack = [
      navManager.stack[0] || {
        navId: 0,
        snapshot: createNavSnapshot({
          kind: "exit-guard",
          category: "All",
          searchQuery: "",
          dietFilter: "all",
          dishId: null,
          feedbackOpen: false,
          settingsView: "auth",
          settingsTab: "qr"
        })
      },
      { navId: 1, snapshot: rootSnap }
    ];
    navManager.currentIndex = 1;
    writeHistoryState("pushState", { __appNav: true, navId: 1, snapshot: rootSnap });
  }

  function pushNavState(overrides = {}) {
    if (!navManager.initialized) return;
    scheduleNavTask(() => {
      ensureRootEntry();
      const snapshot = createNavSnapshot(overrides);
      const current = getCurrentNavEntry();
      if (current && isSameSnapshot(current.snapshot, snapshot)) {
        return;
      }

      navManager.stack.length = navManager.currentIndex + 1;
      const navId = navManager.stack.length;
      navManager.stack.push({ navId, snapshot });
      navManager.currentIndex = navId;
      writeHistoryState("pushState", { __appNav: true, navId, snapshot });
    });
  }

  function replaceNavState(overrides = {}) {
    if (!navManager.initialized) return;
    scheduleNavTask(() => {
      ensureRootEntry();
      const snapshot = createNavSnapshot(overrides);
      const navId = navManager.currentIndex;
      navManager.stack[navId] = { navId, snapshot };
      writeHistoryState("replaceState", { __appNav: true, navId, snapshot });
    });
  }

  function unwindNavToIndex(targetIndex) {
    if (!navManager.initialized) return;
    scheduleNavTask(() => {
      const safeTarget = Math.max(1, targetIndex);
      if (safeTarget >= navManager.currentIndex) return;

      const delta = safeTarget - navManager.currentIndex;
      navManager.currentIndex = safeTarget;
      navManager.pendingGo = true;
      navManager.pendingTargetNavId = safeTarget;

      if (navManager.pendingTimer) clearTimeout(navManager.pendingTimer);
      navManager.pendingTimer = setTimeout(() => {
        flushAfterPopQueue();
      }, 150);

      window.history.go(delta);
    });
  }

  function unwindNavKinds(kinds) {
    if (!navManager.initialized || !Array.isArray(kinds) || kinds.length === 0) return;
    scheduleNavTask(() => {
      let idx = navManager.currentIndex;
      while (idx > 1 && navManager.stack[idx] && kinds.includes(navManager.stack[idx].snapshot.kind)) {
        idx -= 1;
      }
      if (idx < navManager.currentIndex) {
        unwindNavToIndex(idx);
      }
    });
  }

  function isExitConfirmOpen() {
    const modal = document.getElementById("exit-confirm-modal");
    return Boolean(modal && !modal.classList.contains("hidden"));
  }

  function openExitConfirmModal() {
    const modal = document.getElementById("exit-confirm-modal");
    if (!modal || !modal.classList.contains("hidden")) return;
    hideToast();
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    setTimeout(() => document.getElementById("exit-confirm-no-btn")?.focus(), 20);
  }

  function hideExitConfirmModalDOM() {
    const modal = document.getElementById("exit-confirm-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    if (!isAnyPrimaryModalOpen()) {
      document.body.style.overflow = "";
    }
  }

  function dismissExitConfirmModal() {
    hideExitConfirmModalDOM();
    ensureRootEntry();
  }

  function confirmExitApp() {
    hideExitConfirmModalDOM();
    navManager.allowingExit = true;
    if (navManager.currentIndex > 0) {
      window.history.go(-(navManager.currentIndex + 1));
    } else {
      window.history.back();
    }
    setTimeout(() => {
      navManager.allowingExit = false;
    }, 400);
  }

  function isAnyPrimaryModalOpen() {
    const ids = ["customize-modal", "checkout-modal", "customer-modal", "settings-modal", "confirm-modal"];
    return ids.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
  }

  function closeAllModalsDOM() {
    closeConfirmDialog(false, { skipHistory: true });
    App.whatsapp.closeCustomerModal(false, { skipHistory: true });
    App.cart.closeCheckoutModal({ skipHistory: true });
    App.customization.closeCustomizeModal({ skipHistory: true });
    App.admin.closeSettingsModal({ skipHistory: true });
    document.body.style.overflow = "";
  }

  function applyMenuBrowseStateFromSnapshot(snapshot) {
    const targetCat = snapshot.category || "All";
    const targetQuery = snapshot.searchQuery || "";
    const targetDiet = snapshot.dietFilter || "all";

    const catChanged = App.state.activeCategory !== targetCat;
    const searchChanged = App.state.searchQuery !== targetQuery;
    const dietChanged = App.state.dietFilter !== targetDiet;

    if (catChanged) {
      App.state.activeCategory = targetCat;
      App.filters.renderCategoryTabs(true);
    }

    if (searchChanged) {
      if (App.state.searchTrackTimer) {
        clearTimeout(App.state.searchTrackTimer);
        App.state.searchTrackTimer = null;
      }
      App.state.searchQuery = targetQuery;
      if (!targetQuery) {
        App.state.lastTrackedSearchQuery = "";
        App.search.resetMobileSearchScrollState();
      }
      const searchInput = document.getElementById("menu-search");
      const clearSearchBtn = document.getElementById("clear-search-btn");
      if (searchInput && searchInput.value !== targetQuery) {
        searchInput.value = targetQuery;
      }
      if (clearSearchBtn) {
        clearSearchBtn.classList.toggle("hidden", targetQuery.length === 0);
      }
    }

    if (dietChanged) {
      App.state.dietFilter = targetDiet;
      document.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.toggle("active", (c.dataset.diet || "all") === targetDiet);
      });
      App.menu.renderMenu();
    }

    if (catChanged || searchChanged || dietChanged) {
      App.search.renderSearchResults();
    }
  }

  function applyFeedbackStateFromSnapshot(snapshot) {
    const fbToggleBtn = document.getElementById("feedback-toggle-btn");
    const fbBody = document.getElementById("feedback-panel-body");
    if (!fbToggleBtn || !fbBody) return;
    const wantOpen = Boolean(snapshot.feedbackOpen);
    const currentlyOpen = !fbBody.classList.contains("hidden");
    if (wantOpen !== currentlyOpen) {
      fbToggleBtn.setAttribute("aria-expanded", String(wantOpen));
      fbBody.classList.toggle("hidden", !wantOpen);
    }
  }

  function applyNavSnapshot(snapshot) {
    if (!snapshot) return;

    if (snapshot.kind === "exit-guard") {
      closeAllModalsDOM();
      applyMenuBrowseStateFromSnapshot({ category: "All", searchQuery: "", dietFilter: "all" });
      applyFeedbackStateFromSnapshot({ feedbackOpen: false });
      openExitConfirmModal();
      return;
    }

    hideExitConfirmModalDOM();
    applyMenuBrowseStateFromSnapshot(snapshot);
    applyFeedbackStateFromSnapshot(snapshot);

    const customizeEl = document.getElementById("customize-modal");
    const checkoutEl = document.getElementById("checkout-modal");
    const customerEl = document.getElementById("customer-modal");
    const settingsEl = document.getElementById("settings-modal");
    const confirmEl = document.getElementById("confirm-modal");

    if (snapshot.kind === "customize") {
      closeConfirmDialog(false, { skipHistory: true });
      App.whatsapp.closeCustomerModal(false, { skipHistory: true });
      App.cart.closeCheckoutModal({ skipHistory: true });
      App.admin.closeSettingsModal({ skipHistory: true });
      if (snapshot.dishId && (customizeEl.classList.contains("hidden") || App.state.customizingDishId !== snapshot.dishId)) {
        App.customization.openCustomizeModal(snapshot.dishId, { skipHistory: true });
      }
      return;
    }

    if (snapshot.kind === "cart") {
      App.customization.closeCustomizeModal({ skipHistory: true });
      closeConfirmDialog(false, { skipHistory: true });
      App.whatsapp.closeCustomerModal(true, { skipHistory: true });
      App.admin.closeSettingsModal({ skipHistory: true });
      if (checkoutEl.classList.contains("hidden")) {
        App.cart.openCheckoutModal({ skipHistory: true });
      } else if (document.getElementById("view-order-summary").classList.contains("hidden")) {
        App.cart.renderOrderSummaryModal();
      }
      return;
    }

    if (snapshot.kind === "customer") {
      App.customization.closeCustomizeModal({ skipHistory: true });
      closeConfirmDialog(false, { skipHistory: true });
      App.admin.closeSettingsModal({ skipHistory: true });
      if (checkoutEl.classList.contains("hidden")) {
        App.cart.openCheckoutModal({ skipHistory: true });
      } else if (document.getElementById("view-order-summary").classList.contains("hidden")) {
        App.cart.renderOrderSummaryModal();
      }
      if (customerEl.classList.contains("hidden")) {
        if (App.whatsapp.validateOrderReadyForCustomerStep()) {
          App.whatsapp.openCustomerModal({ skipHistory: true });
        } else {
          replaceNavState({ kind: "cart" });
        }
      }
      return;
    }

    if (snapshot.kind === "handoff") {
      App.customization.closeCustomizeModal({ skipHistory: true });
      closeConfirmDialog(false, { skipHistory: true });
      App.whatsapp.closeCustomerModal(true, { skipHistory: true });
      App.admin.closeSettingsModal({ skipHistory: true });
      if (checkoutEl.classList.contains("hidden")) {
        checkoutEl.classList.remove("hidden");
        document.body.style.overflow = "hidden";
      }
      if (App.state.lastOrderSnapshot) {
        App.cart.setModalView(
          "view-whatsapp-handoff",
          App.language.t("handoffTitle"),
          App.state.lastOrderSnapshot.tableLabel || App.settings.getTableDisplayLabel()
        );
      } else {
        App.cart.renderOrderSummaryModal();
      }
      return;
    }

    if (snapshot.kind === "confirm") {
      App.customization.closeCustomizeModal({ skipHistory: true });
      App.whatsapp.closeCustomerModal(true, { skipHistory: true });
      App.admin.closeSettingsModal({ skipHistory: true });
      if (confirmEl && confirmEl.classList.contains("hidden")) {
        if (checkoutEl && !checkoutEl.classList.contains("hidden")) {
          replaceNavState({ kind: "cart" });
        } else {
          replaceNavState({ kind: "root" });
        }
      }
      return;
    }

    if (snapshot.kind === "settings") {
      App.customization.closeCustomizeModal({ skipHistory: true });
      closeConfirmDialog(false, { skipHistory: true });
      App.whatsapp.closeCustomerModal(false, { skipHistory: true });
      App.cart.closeCheckoutModal({ skipHistory: true });
      if (settingsEl.classList.contains("hidden")) {
        App.admin.openSettingsModal({ skipHistory: true });
      }
      if (snapshot.settingsView === "qr" && App.state.settingsUnlocked) {
        App.admin.showSettingsQrView({ skipHistory: true });
        App.admin.switchSettingsTab(snapshot.settingsTab || "qr", { skipHistory: true });
      } else {
        App.admin.showSettingsAuthView();
      }
      return;
    }

    closeAllModalsDOM();
  }

  function handlePopState(event) {
    if (navManager.allowingExit) return;

    const stateData = event.state;
    const isOurs = Boolean(stateData && stateData.__appNav && stateData.snapshot);

    if (navManager.pendingGo) {
      const reachedTarget = isOurs && stateData.navId === navManager.pendingTargetNavId;
      if (isOurs) {
        navManager.currentIndex = Math.max(0, stateData.navId);
        if (navManager.stack[navManager.currentIndex]) {
          navManager.stack[navManager.currentIndex] = { navId: stateData.navId, snapshot: stateData.snapshot };
        }
      }
      if (reachedTarget) {
        applyNavSnapshot(stateData.snapshot);
        flushAfterPopQueue();
        return;
      }
      flushAfterPopQueue();
    }

    if (!isOurs) {
      closeAllModalsDOM();
      applyMenuBrowseStateFromSnapshot({ category: "All", searchQuery: "", dietFilter: "all" });
      applyFeedbackStateFromSnapshot({ feedbackOpen: false });
      navManager.currentIndex = 0;
      writeHistoryState("replaceState", {
        __appNav: true,
        navId: 0,
        snapshot: navManager.stack[0]?.snapshot || createNavSnapshot({ kind: "exit-guard" })
      });
      openExitConfirmModal();
      return;
    }

    const navId = Math.max(0, Number(stateData.navId) || 0);
    navManager.currentIndex = navId;
    navManager.stack[navId] = { navId, snapshot: stateData.snapshot };
    applyNavSnapshot(stateData.snapshot);
  }

  function isEditableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName ? el.tagName.toUpperCase() : "";
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      const nonTextTypes = new Set(["button", "submit", "reset", "checkbox", "radio", "range", "color", "file", "image", "hidden"]);
      return !nonTextTypes.has(type);
    }
    return false;
  }

  function isBackShortcutKeyEvent(e) {
    if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) return true;
    if (e.key === "Backspace" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) return true;
    if (e.altKey && e.key === "ArrowLeft" && !e.ctrlKey && !e.metaKey && !e.shiftKey) return true;
    return false;
  }

  function navigateBack() {
    if (isExitConfirmOpen()) {
      dismissExitConfirmModal();
      return;
    }

    if (navManager.currentIndex > 1) {
      window.history.back();
      return;
    }

    if (navManager.currentIndex === 1) {
      window.history.back();
      return;
    }

    if (isAnyPrimaryModalOpen()) {
      closeAllModalsDOM();
      ensureRootEntry();
      return;
    }
    openExitConfirmModal();
  }

  function syncMenuBrowseHistory(trigger) {
    const hasSearch = App.state.searchQuery.trim().length > 0;
    const hasCategory = Boolean(App.state.activeCategory && App.state.activeCategory !== "All");
    const hasDiet = Boolean(App.state.dietFilter && App.state.dietFilter !== "all");

    if (!hasSearch && !hasCategory && !hasDiet) {
      unwindNavKinds(["category", "search", "filter"]);
      return;
    }

    const currentKind = getCurrentNavKind();
    if (trigger === "search") {
      if (hasSearch) {
        if (currentKind === "search") replaceNavState({ kind: "search" });
        else pushNavState({ kind: "search" });
      } else if (currentKind === "search") {
        unwindNavKinds(["search"]);
      }
      return;
    }

    if (trigger === "category") {
      if (hasCategory) {
        pushNavState({ kind: "category" });
      } else if (currentKind === "category") {
        unwindNavKinds(["category"]);
      } else if (hasDiet) {
        replaceNavState({ kind: "filter" });
      }
      return;
    }

    if (trigger === "filter") {
      if (hasDiet) {
        if (currentKind === "filter") replaceNavState({ kind: "filter" });
        else pushNavState({ kind: "filter" });
      } else if (currentKind === "filter") {
        unwindNavKinds(["filter"]);
      } else if (hasCategory) {
        replaceNavState({ kind: "category" });
      } else if (hasSearch) {
        replaceNavState({ kind: "search" });
      }
      return;
    }

    if (trigger === "clear") {
      if (!hasDiet) {
        unwindNavKinds(["category", "search", "filter"]);
      } else {
        unwindNavKinds(["category", "search"]);
        scheduleNavTask(() => {
          if (getCurrentNavKind() === "filter") {
            replaceNavState({ kind: "filter" });
          } else {
            pushNavState({ kind: "filter" });
          }
        });
      }
    }
  }

  function initBackNavigation() {
    if (navManager.initialized) return;
    navManager.initialized = true;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const exitGuardSnap = createNavSnapshot({
      kind: "exit-guard",
      category: "All",
      searchQuery: "",
      dietFilter: "all",
      dishId: null,
      feedbackOpen: false,
      settingsView: "auth",
      settingsTab: "qr"
    });

    navManager.stack = [{ navId: 0, snapshot: exitGuardSnap }];
    navManager.currentIndex = 0;
    writeHistoryState("replaceState", { __appNav: true, navId: 0, snapshot: exitGuardSnap });

    window.addEventListener("popstate", handlePopState);

    document.addEventListener("click", () => {
      if (!isExitConfirmOpen()) ensureRootEntry();
    }, { capture: true, passive: true });

    document.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (!isExitConfirmOpen() && !isBackShortcutKeyEvent(e)) {
        ensureRootEntry();
      }
    }, { capture: true, passive: true });

    document.getElementById("exit-confirm-yes-btn")?.addEventListener("click", confirmExitApp);
    document.getElementById("exit-confirm-no-btn")?.addEventListener("click", dismissExitConfirmModal);
    document.getElementById("exit-confirm-close-x")?.addEventListener("click", dismissExitConfirmModal);
    document.getElementById("exit-confirm-backdrop")?.addEventListener("click", dismissExitConfirmModal);
  }

  App.nav = {
    pushState: pushNavState,
    replaceState: replaceNavState,
    unwindKinds: unwindNavKinds,
    unwindToIndex: unwindNavToIndex,
    getCurrentEntry: getCurrentNavEntry,
    getCurrentKind: getCurrentNavKind,
    getCurrentIndex: () => navManager.currentIndex,
    getStackItem: (idx) => navManager.stack[idx] || null,
    isAnyPrimaryModalOpen,
    isExitConfirmOpen,
    syncMenuBrowseHistory
  };

  /* ------------------------------------------------------------------------
     Event Bindings & Application Startup
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Language Switcher
    document.getElementById("lang-en-btn").addEventListener("click", () => App.language.switchLanguage("en"));
    document.getElementById("lang-hi-btn").addEventListener("click", () => App.language.switchLanguage("hi"));

    document.getElementById("dismiss-warning-btn").addEventListener("click", () => {
      document.getElementById("table-warning").classList.add("hidden");
    });

    // Confirm Dialog bindings
    document.getElementById("confirm-ok-btn").addEventListener("click", () => closeConfirmDialog(true));
    document.getElementById("confirm-cancel-btn").addEventListener("click", () => closeConfirmDialog(false));
    document.getElementById("confirm-cancel-x").addEventListener("click", () => closeConfirmDialog(false));
    document.getElementById("confirm-backdrop").addEventListener("click", () => closeConfirmDialog(false));

    // Search & Dietary Filter
    const searchInput = document.getElementById("menu-search");
    const clearSearchBtn = document.getElementById("clear-search-btn");

    App.search.bindMobileKeyboardViewportGuard(searchInput);

    const resetCategoryForSearch = () => {
      if (App.state.activeCategory !== "All") {
        App.state.activeCategory = "All";
        App.filters.renderCategoryTabs();
        App.search.renderSearchResults();
        syncMenuBrowseHistory("category");
      }
    };

    searchInput.addEventListener("focus", resetCategoryForSearch);
    searchInput.addEventListener("click", resetCategoryForSearch);
    searchInput.addEventListener("blur", () => App.search.resetMobileSearchScrollState());

    searchInput.addEventListener("input", () => {
      App.state.searchQuery = searchInput.value;
      if (App.state.searchQuery.length > 0 && App.state.activeCategory !== "All") {
        App.state.activeCategory = "All";
        App.filters.renderCategoryTabs();
      }
      clearSearchBtn.classList.toggle("hidden", App.state.searchQuery.length === 0);
      App.search.renderSearchResults();
      App.search.triggerMobileSearchAutoScroll(searchInput);
      App.search.scheduleSearchTracking(App.state.searchQuery);
      syncMenuBrowseHistory("search");
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        App.search.trackSearchKeyword(searchInput.value);
      }
    });

    searchInput.addEventListener("change", () => {
      App.search.trackSearchKeyword(searchInput.value);
    });

    clearSearchBtn.addEventListener("click", () => {
      App.search.clearSearchQuery();
      syncMenuBrowseHistory("search");
    });
    document.getElementById("search-section-clear-btn")?.addEventListener("click", () => {
      App.search.clearActiveResultsSelection();
      syncMenuBrowseHistory("clear");
    });
    document.getElementById("empty-search-clear-btn")?.addEventListener("click", () => {
      App.search.clearActiveResultsSelection();
      syncMenuBrowseHistory("clear");
    });

    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const nextDiet = chip.dataset.diet || "all";
        if (App.state.dietFilter === nextDiet) return;
        document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        App.state.dietFilter = nextDiet;
        App.search.renderSearchResults();
        App.menu.renderMenu();
        syncMenuBrowseHistory("filter");
      });
    });

    document.getElementById("reset-filters-btn").addEventListener("click", () => {
      App.state.activeCategory = "All";
      App.search.clearSearchQuery();
      App.state.dietFilter = "all";
      document.querySelectorAll(".filter-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.diet === "all");
      });
      App.filters.renderCategoryTabs();
      App.menu.renderMenu();
      syncMenuBrowseHistory("clear");
    });

    // Dish Detail & Customization Bottom Sheet
    document.getElementById("customize-qty-minus").addEventListener("click", () => {
      App.state.customizingQty = Math.max(1, (App.state.customizingQty || 1) - 1);
      App.customization.updateCustomizeModalTotal();
    });
    document.getElementById("customize-qty-plus").addEventListener("click", () => {
      App.state.customizingQty = Math.min(50, (App.state.customizingQty || 1) + 1);
      App.customization.updateCustomizeModalTotal();
    });
    document.getElementById("confirm-customize-btn").addEventListener("click", () => {
      const sel = App.customization.getSelectedCustomizationFromModal(true);
      if (!sel) return;
      App.cart.addCustomizedItemToCart(sel.dish.id, sel.sizeId, sel.addonIds, sel.qty, sel.note);
      App.customization.closeCustomizeModal();
    });
    document.getElementById("close-customize-btn").addEventListener("click", App.customization.closeCustomizeModal);
    document.getElementById("customize-backdrop").addEventListener("click", App.customization.closeCustomizeModal);

    // Cart Drawer & Kitchen Order Modal
    document.getElementById("open-checkout-btn").addEventListener("click", App.cart.openCheckoutModal);
    document.getElementById("close-modal-btn").addEventListener("click", App.cart.closeCheckoutModal);
    document.getElementById("modal-backdrop").addEventListener("click", App.cart.closeCheckoutModal);
    const addMoreBtn = document.getElementById("add-more-btn");
    if (addMoreBtn) {
      addMoreBtn.addEventListener("click", () => {
        App.cart.closeCheckoutModal();
        document.getElementById("menu-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    const emptyBrowseBtn = document.getElementById("empty-browse-btn");
    if (emptyBrowseBtn) emptyBrowseBtn.addEventListener("click", App.cart.closeCheckoutModal);

    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.repeat) return;

      if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        navigateBack();
        return;
      }

      if (e.key === "Backspace" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        if (isEditableElement(e.target) || isEditableElement(document.activeElement)) return;
        e.preventDefault();
        navigateBack();
        return;
      }

      if (e.altKey && e.key === "ArrowLeft" && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (isEditableElement(e.target) || isEditableElement(document.activeElement)) return;
        e.preventDefault();
        navigateBack();
      }
    });

    document.querySelectorAll(".quick-note-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const notesEl = document.getElementById("order-notes-input");
        const phrase = chip.dataset.note || "";
        if (!phrase) return;
        const curr = notesEl.value.trim();
        if (!curr.toLowerCase().includes(phrase.toLowerCase())) {
          notesEl.value = curr ? `${curr}, ${phrase}` : phrase;
        }
      });
    });

    document.getElementById("clear-cart-modal-btn").addEventListener("click", () => {
      openConfirmDialog("Clear Cart", "Remove all items from your current cart?", () => {
        App.cart.clearCart();
        App.cart.closeCheckoutModal();
        showToast("Cart cleared.");
      }, "Clear Cart");
    });

    // Customer Name Modal -> WhatsApp Order
    document.getElementById("send-order-btn").addEventListener("click", App.whatsapp.openCustomerModal);
    document.getElementById("customer-details-form")?.addEventListener("submit", App.whatsapp.handleCustomerOrderSubmit);
    document.getElementById("customer-name-input")?.addEventListener("input", () => App.whatsapp.setCustomerNameError(""));
    document.getElementById("customer-back-btn")?.addEventListener("click", () => App.whatsapp.closeCustomerModal(true));
    document.getElementById("customer-close-x")?.addEventListener("click", () => App.whatsapp.closeCustomerModal(true));
    document.getElementById("customer-backdrop")?.addEventListener("click", () => App.whatsapp.closeCustomerModal(true));

    document.getElementById("reset-after-order-btn").addEventListener("click", () => {
      App.cart.clearCart();
      document.getElementById("order-notes-input").value = "";
      App.state.lastOrderSnapshot = null;
      App.cart.closeCheckoutModal();
      showToast("Started a new order!");
    });

    document.getElementById("keep-cart-close-btn").addEventListener("click", App.cart.closeCheckoutModal);

    // Feedback Panel
    const fbToggleBtn = document.getElementById("feedback-toggle-btn");
    const fbBody = document.getElementById("feedback-panel-body");
    fbToggleBtn.addEventListener("click", () => {
      const expanded = fbToggleBtn.getAttribute("aria-expanded") === "true";
      const nextExpanded = !expanded;
      fbToggleBtn.setAttribute("aria-expanded", String(nextExpanded));
      fbBody.classList.toggle("hidden", !nextExpanded);
      if (nextExpanded) {
        pushNavState({ kind: "feedback" });
      } else {
        unwindNavKinds(["feedback"]);
      }
    });
    document.getElementById("feedback-form").addEventListener("submit", App.feedback.handleFeedbackSubmit);
    document.getElementById("fb-name")?.addEventListener("input", () => App.feedback.setFeedbackError(""));
    document.getElementById("fb-comments")?.addEventListener("input", () => App.feedback.setFeedbackError(""));
    document.getElementById("fb-new-btn").addEventListener("click", App.feedback.resetFeedbackForm);

    // Settings Modal (Password Gate + QR Code Generator + Admin Settings)
    document.getElementById("open-settings-btn").addEventListener("click", App.admin.openSettingsModal);
    document.getElementById("close-settings-btn").addEventListener("click", App.admin.closeSettingsModal);
    document.getElementById("cancel-settings-btn").addEventListener("click", App.admin.closeSettingsModal);
    document.getElementById("settings-backdrop").addEventListener("click", App.admin.closeSettingsModal);
    document.getElementById("lock-settings-btn").addEventListener("click", App.admin.closeSettingsModal);

    document.getElementById("toggle-password-btn").addEventListener("click", () => {
      const input = document.getElementById("settings-password-input");
      App.admin.setPasswordVisibility(input.type === "password");
      input.focus();
    });

    document.getElementById("settings-password-input").addEventListener("input", () => {
      document.getElementById("settings-auth-error").classList.add("hidden");
    });

    document.getElementById("settings-auth-form").addEventListener("submit", App.admin.handleAdminAuthSubmit);
    document.getElementById("generate-qr-btn").addEventListener("click", App.qrCode.generateTableQrCodes);
    document.getElementById("download-all-qr-btn").addEventListener("click", App.qrCode.handleDownloadAllQrZip);

    document.querySelectorAll(".settings-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => App.admin.switchSettingsTab(tabBtn.dataset.settingsTab || "qr"));
    });

    document.getElementById("settings-restaurant-form").addEventListener("submit", App.admin.handleRestaurantSettingsSubmit);
    document.getElementById("reset-rest-settings-btn").addEventListener("click", App.admin.handleRestoreDefaultSettings);

    // Back to top button (passive + rAF throttled scroll check)
    const backTopBtn = document.getElementById("back-to-top-btn");
    let scrollTicking = false;
    let lastBackTopHidden = true;
    window.addEventListener("scroll", () => {
      if (!backTopBtn || scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        const shouldHide = window.scrollY < 320;
        if (shouldHide !== lastBackTopHidden) {
          lastBackTopHidden = shouldHide;
          backTopBtn.classList.toggle("hidden", shouldHide);
        }
      });
    }, { passive: true });
    if (backTopBtn) {
      backTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    window.addEventListener("resize", App.settings.syncStickyOffsets, { passive: true });
  }

  function runOpeningSplashAnimation() {
    const splash = document.getElementById("brand-splash");
    if (!splash) return;

    const prefersReduced = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      splash.classList.add("hidden");
      return;
    }

    let dismissed = false;
    const finishExit = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add("is-exiting");
      setTimeout(() => {
        splash.classList.add("hidden");
      }, 380);
    };

    splash.addEventListener("click", finishExit, { once: true });
    setTimeout(finishExit, 1120);
  }

  function initApp() {
    runOpeningSplashAnimation();
    App.settings.loadEffectiveSettings();
    App.state.sessionId = App.utils.getOrCreateSessionId();

    const savedLang = App.utils.safeStorageGet(window.localStorage, App.constants.LANG_KEY);
    if (savedLang === "en" || savedLang === "hi") {
      App.state.lang = savedLang;
    }

    const tableInfo = App.settings.parseTableFromUrl();
    App.state.tableSelection = tableInfo.table;
    App.state.orderSource = tableInfo.orderSource;
    App.state.orderType = "DINE_IN";

    App.language.applyStaticTranslations();
    App.settings.renderTableBanner();
    if (!tableInfo.valid) App.settings.showTableWarning(tableInfo.warning);

    App.cart.loadCartFromStorage();
    App.settings.renderHeaderAndFooter();
    App.menu.renderPromoBanner();
    App.menu.renderChefSignatures();
    App.filters.renderCategoryTabs();
    App.search.renderSearchResults();
    App.menu.renderMenu();
    App.cart.renderFloatingCartBar();
    App.feedback.renderFeedbackHistory();

    bindEvents();
    initBackNavigation();
    App.settings.syncStickyOffsets();

    setInterval(App.settings.renderHeaderAndFooter, 60000);
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initApp);
  }
})(window.RestaurantApp = window.RestaurantApp || {});
