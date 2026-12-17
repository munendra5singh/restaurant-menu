/* ==========================================================================
   ADMIN SETTINGS MODAL, PASSWORD GATE & RESTAURANT INFO EDITOR MODULE
   ========================================================================== */

((App) => {
  function setPasswordVisibility(visible) {
    const input = document.getElementById("settings-password-input");
    const toggleBtn = document.getElementById("toggle-password-btn");
    const eyeShow = document.getElementById("eye-icon-show");
    const eyeHide = document.getElementById("eye-icon-hide");
    if (!input || !toggleBtn) return;

    input.type = visible ? "text" : "password";
    toggleBtn.setAttribute("aria-pressed", String(visible));
    toggleBtn.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    if (eyeShow) eyeShow.classList.toggle("hidden", visible);
    if (eyeHide) eyeHide.classList.toggle("hidden", !visible);
  }

  function setRestaurantSettingsStatus(message, isError = false) {
    const el = document.getElementById("settings-rest-status");
    if (!el) return;
    if (!message) {
      el.textContent = "";
      el.classList.add("hidden");
      el.classList.remove("is-success", "is-error");
      return;
    }
    el.textContent = message;
    el.classList.remove("hidden", "is-success", "is-error");
    el.classList.add(isError ? "is-error" : "is-success");
  }

  function switchSettingsTab(tabName, options = {}) {
    const normalizedTab = tabName === "restaurant" ? "restaurant" : "qr";
    document.querySelectorAll(".settings-tab").forEach((btn) => {
      const active = btn.dataset.settingsTab === normalizedTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.getElementById("settings-pane-qr")?.classList.toggle("hidden", normalizedTab !== "qr");
    document.getElementById("settings-pane-restaurant")?.classList.toggle("hidden", normalizedTab !== "restaurant");

    if (!options.skipHistory && App.state.settingsUnlocked) {
      const current = App.nav.getCurrentEntry();
      const prevEntry = App.nav.getStackItem(App.nav.getCurrentIndex() - 1);
      if (normalizedTab === "restaurant") {
        App.nav.pushState({ kind: "settings", settingsView: "qr", settingsTab: "restaurant" });
      } else if (
        current?.snapshot?.kind === "settings" &&
        current.snapshot.settingsTab === "restaurant" &&
        prevEntry?.snapshot?.kind === "settings"
      ) {
        App.nav.unwindToIndex(App.nav.getCurrentIndex() - 1);
      } else if (current?.snapshot?.kind === "settings") {
        App.nav.replaceState({ kind: "settings", settingsView: "qr", settingsTab: "qr" });
      }
    }
  }

  function populateRestaurantSettingsForm() {
    const cfg = App.config;
    document.getElementById("adm-rest-name").value = cfg.restaurantName || "";
    document.getElementById("adm-rest-tagline").value = cfg.tagline || "";
    document.getElementById("adm-rest-phone").value = cfg.phoneNumber || "";
    document.getElementById("adm-rest-whatsapp").value = cfg.whatsappNumber || "";
    document.getElementById("adm-rest-upi").value = cfg.upiId || "";
    document.getElementById("adm-rest-address").value = cfg.address || "";
    const findSocial = (key, label) =>
      (cfg.socialLinks || []).find((s) => s.key === key || s.label === label)?.url || "";
    const igEl = document.getElementById("adm-social-instagram");
    const fbEl = document.getElementById("adm-social-facebook");
    const gEl = document.getElementById("adm-social-google");
    if (igEl) igEl.value = findSocial("instagram", "Instagram");
    if (fbEl) fbEl.value = findSocial("facebook", "Facebook");
    if (gEl) gEl.value = findSocial("google", "Google Reviews");
    const statusCfg = cfg.restaurantStatus || {};
    document.getElementById("adm-open-time").value = statusCfg.openingTime || cfg.openingTime || "10:00";
    document.getElementById("adm-close-time").value = statusCfg.closingTime || cfg.closingTime || "23:00";
    document.getElementById("adm-hours-enabled").checked = statusCfg.enabled !== false;
    document.getElementById("adm-manual-ordering").checked = statusCfg.manualOrderingEnabled !== false;
    setRestaurantSettingsStatus("");
  }

  function showSettingsAuthView() {
    App.state.settingsUnlocked = false;
    document.getElementById("settings-modal-title").textContent = "Settings";
    document.getElementById("settings-modal-subtitle").textContent = "Enter admin password to continue";
    document.getElementById("settings-auth-view").classList.remove("hidden");
    document.getElementById("settings-qr-view").classList.add("hidden");
    document.getElementById("settings-auth-error").classList.add("hidden");
    document.getElementById("settings-password-input").value = "";
    setPasswordVisibility(false);
  }

  function showSettingsQrView(options = {}) {
    App.state.settingsUnlocked = true;
    document.getElementById("settings-modal-title").textContent = "Restaurant & QR Settings";
    document.getElementById("settings-modal-subtitle").textContent = "Manage table QR codes and restaurant info";
    document.getElementById("settings-auth-view").classList.add("hidden");
    document.getElementById("settings-qr-view").classList.remove("hidden");
    document.getElementById("qr-total-tables-input").value = String(App.config.totalTables);
    App.qrCode.setQrStatusMessage("");
    const previewGrid = document.getElementById("qr-preview-grid");
    previewGrid.replaceChildren();
    previewGrid.classList.add("hidden");
    App.state.generatedQrItems = [];
    populateRestaurantSettingsForm();
    switchSettingsTab("qr", { skipHistory: true });
    if (!options.skipHistory && App.nav.getCurrentKind() === "settings") {
      App.nav.replaceState({ kind: "settings", settingsView: "qr", settingsTab: "qr" });
    }
  }

  function openSettingsModal(options = {}) {
    App.ui.hideToast();
    showSettingsAuthView();
    document.getElementById("settings-modal").classList.remove("hidden");
    if (!options.skipHistory) {
      App.nav.pushState({ kind: "settings", settingsView: "auth", settingsTab: "qr" });
    }
    setTimeout(() => {
      document.getElementById("settings-password-input")?.focus();
    }, 20);
  }

  function closeSettingsModal(options = {}) {
    const modal = document.getElementById("settings-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    showSettingsAuthView();
    if (!options.skipHistory) {
      App.nav.unwindKinds(["settings"]);
    }
  }

  function handleAdminAuthSubmit(e) {
    e.preventDefault();
    const input = document.getElementById("settings-password-input");
    const errEl = document.getElementById("settings-auth-error");
    const entered = input.value;
    const expected = String(App.config.adminPassword || "");

    if (!entered || entered !== expected) {
      errEl.textContent = "Incorrect password. Please try again.";
      errEl.classList.remove("hidden");
      input.focus();
      input.select();
      return;
    }

    errEl.classList.add("hidden");
    showSettingsQrView();
  }

  function handleRestaurantSettingsSubmit(e) {
    e.preventDefault();
    const restName = document.getElementById("adm-rest-name").value.trim();
    const waRaw = document.getElementById("adm-rest-whatsapp").value.trim();
    const waDigits = App.utils.sanitizePhoneDigits(waRaw);

    if (!restName) {
      setRestaurantSettingsStatus("Restaurant name is required.", true);
      document.getElementById("adm-rest-name").focus();
      return;
    }
    if (waDigits.length < 10) {
      setRestaurantSettingsStatus("Enter a valid WhatsApp number with country code (at least 10 digits).", true);
      document.getElementById("adm-rest-whatsapp").focus();
      return;
    }

    const cfg = App.config;
    cfg.restaurantName = restName;
    cfg.tagline = document.getElementById("adm-rest-tagline").value.trim();
    cfg.phoneNumber = document.getElementById("adm-rest-phone").value.trim() || cfg.phoneNumber;
    cfg.whatsappNumber = waDigits;
    cfg.upiId = document.getElementById("adm-rest-upi").value.trim();
    cfg.address = document.getElementById("adm-rest-address").value.trim();
    const igUrl = (document.getElementById("adm-social-instagram")?.value || "").trim();
    const fbUrl = (document.getElementById("adm-social-facebook")?.value || "").trim();
    const googleUrl = (document.getElementById("adm-social-google")?.value || "").trim();
    cfg.socialLinks = [
      { key: "instagram", label: "Instagram", url: /^https?:\/\//i.test(igUrl) ? igUrl : "" },
      { key: "facebook", label: "Facebook", url: /^https?:\/\//i.test(fbUrl) ? fbUrl : "" },
      { key: "google", label: "Google Reviews", url: /^https?:\/\//i.test(googleUrl) ? googleUrl : "" }
    ];

    const openT = document.getElementById("adm-open-time").value || "10:00";
    const closeT = document.getElementById("adm-close-time").value || "23:00";
    cfg.openingTime = openT;
    cfg.closingTime = closeT;
    cfg.restaurantStatus = {
      enabled: document.getElementById("adm-hours-enabled").checked,
      manualOrderingEnabled: document.getElementById("adm-manual-ordering").checked,
      openingTime: openT,
      closingTime: closeT
    };

    App.settings.saveEffectiveSettings();
    App.settings.renderTableBanner();
    App.settings.renderHeaderAndFooter();
    if (!document.getElementById("checkout-modal").classList.contains("hidden")) {
      App.cart.renderOrderSummaryModal();
    }
    setRestaurantSettingsStatus("Restaurant settings saved in this browser.", false);
    App.ui.showToast("Restaurant settings updated.");
  }

  function handleRestoreDefaultSettings() {
    App.utils.safeStorageRemove(window.localStorage, App.constants.ADMIN_SETTINGS_KEY);
    App.settings.loadEffectiveSettings();
    populateRestaurantSettingsForm();
    document.getElementById("qr-total-tables-input").value = String(App.config.totalTables);
    App.settings.renderTableBanner();
    App.settings.renderHeaderAndFooter();
    setRestaurantSettingsStatus("Default settings restored.", false);
    App.ui.showToast("Default settings restored.");
  }

  App.admin = {
    setPasswordVisibility,
    setRestaurantSettingsStatus,
    switchSettingsTab,
    populateRestaurantSettingsForm,
    showSettingsAuthView,
    showSettingsQrView,
    openSettingsModal,
    closeSettingsModal,
    handleAdminAuthSubmit,
    handleRestaurantSettingsSubmit,
    handleRestoreDefaultSettings
  };
})(window.RestaurantApp = window.RestaurantApp || {});
