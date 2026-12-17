/* ==========================================================================
   WHATSAPP KITCHEN ORDER & CUSTOMER DETAILS MODULE
   ========================================================================== */

((App) => {
  function createOrderSnapshot(notes = "", customerName = "") {
    const bill = App.billing.calculateOrderBill();
    const refCode = App.cart.ensureClientReferenceCode();
    const now = new Date();
    const dateTimeStr = now.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    return {
      refCode,
      timestamp: now.getTime(),
      dateTimeStr,
      restaurantName: App.config.restaurantName,
      customerName: String(customerName || "").trim(),
      orderSource: App.settings.getOrderSource(),
      tableLabel: App.settings.getTableDisplayLabel(),
      tableNumber: App.state.tableSelection,
      specialInstructions: notes || "None",
      items: bill.lineItems.map((it) => ({
        dishId: it.dish.id,
        name: it.dish.name,
        sizeId: it.sizeId,
        sizeName: it.sizeName,
        addonIds: it.addons.map((a) => a.id),
        addonsText: it.addons.map((a) => a.name).join(", "),
        note: it.note || "",
        unitPrice: it.unitPrice,
        qty: it.qty,
        lineTotal: it.lineTotal
      })),
      subtotal: bill.subtotal,
      gstPct: bill.gstPct,
      gstAmount: bill.gstAmount,
      scPct: bill.scPct,
      serviceCharge: bill.serviceCharge,
      grandTotal: bill.grandTotal
    };
  }

  function buildWhatsAppOrderMessage(snapshot) {
    const formatPrice = App.billing.formatPrice;
    const lines = [
      `TABLE ORDER`,
      ``,
      `Restaurant: ${snapshot.restaurantName}`,
      `Customer Name: ${snapshot.customerName}`,
      `Table: ${snapshot.tableLabel}`,
      `Reference (WhatsApp only): ${snapshot.refCode}`,
      ``,
      `ORDERED ITEMS:`
    ];

    snapshot.items.forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.name} x ${it.qty} — ${formatPrice(it.lineTotal)} (${formatPrice(it.unitPrice)} each)`);
      if (it.sizeName) {
        lines.push(`   Size: ${it.sizeName}`);
      }
      if (it.addonsText) {
        lines.push(`   Add-ons: ${it.addonsText}`);
      }
      if (it.note) {
        lines.push(`   Note: ${it.note}`);
      }
    });

    lines.push(``);
    lines.push(`Subtotal: ${formatPrice(snapshot.subtotal)}`);
    if (snapshot.gstAmount > 0) {
      lines.push(`GST (${snapshot.gstPct}%): ${formatPrice(snapshot.gstAmount)}`);
    }
    if (snapshot.serviceCharge > 0) {
      lines.push(`Service Charge (${snapshot.scPct}%): ${formatPrice(snapshot.serviceCharge)}`);
    }
    lines.push(`Total Bill: ${formatPrice(snapshot.grandTotal)}`);
    lines.push(``);
    lines.push(`Payment at Restaurant.`);
    lines.push(`Cash & UPI accepted at the counter.`);
    if (snapshot.specialInstructions && snapshot.specialInstructions !== "None") {
      lines.push(`Instructions: ${snapshot.specialInstructions}`);
    }

    return lines.join("\n");
  }

  function setCustomerNameError(message = "") {
    const inputEl = document.getElementById("customer-name-input");
    const errEl = document.getElementById("customer-name-error");
    if (!errEl || !inputEl) return;
    if (!message) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
      inputEl.classList.remove("is-invalid");
      return;
    }
    errEl.textContent = message;
    errEl.classList.remove("hidden");
    inputEl.classList.add("is-invalid");
  }

  function validateAndNormalizeCustomerName(rawValue) {
    const t = App.language.t;
    const normalized = String(rawValue || "").trim().replace(/\s+/g, " ");
    if (!normalized) {
      return { valid: false, error: t("customerNameRequiredError"), value: "" };
    }
    if (normalized.length > 60) {
      return { valid: false, error: t("customerNameLengthError"), value: normalized.slice(0, 60) };
    }
    return { valid: true, error: "", value: normalized };
  }

  function validateOrderReadyForCustomerStep() {
    const avail = App.settings.getOrderingAvailability();
    if (!avail.canOrder) {
      App.ui.showToast("Ordering is currently closed.");
      return false;
    }
    if (App.cart.getCartUnavailableItems().length > 0) {
      App.ui.showToast("Remove sold-out items before sending.");
      App.cart.renderOrderSummaryModal();
      return false;
    }

    const bill = App.billing.calculateOrderBill();
    if (bill.totalItems === 0) return false;

    const waDigits = App.utils.sanitizePhoneDigits(App.config.whatsappNumber);
    if (waDigits.length < 10) {
      App.ui.showToast("Invalid restaurant WhatsApp number configured.");
      return false;
    }
    return true;
  }

  function openCustomerModal(options = {}) {
    if (!validateOrderReadyForCustomerStep()) return;

    const modal = document.getElementById("customer-modal");
    const tableDisplay = document.getElementById("customer-table-display");
    const inputEl = document.getElementById("customer-name-input");
    const continueBtn = document.getElementById("customer-continue-btn");

    if (tableDisplay) tableDisplay.textContent = App.settings.getTableDisplayLabel();
    if (inputEl) {
      inputEl.value = App.state.customerName || "";
      inputEl.placeholder = App.language.t("customerNamePlaceholder");
    }
    if (continueBtn) continueBtn.disabled = false;
    App.state.isSubmittingOrder = false;
    setCustomerNameError("");

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (!options.skipHistory) {
      App.nav.pushState({ kind: "customer" });
    }
    setTimeout(() => inputEl?.focus(), 30);
  }

  function closeCustomerModal(preserveCheckout = true, options = {}) {
    const modal = document.getElementById("customer-modal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    App.state.isSubmittingOrder = false;
    const continueBtn = document.getElementById("customer-continue-btn");
    if (continueBtn) continueBtn.disabled = false;
    setCustomerNameError("");

    const checkoutOpen = !document.getElementById("checkout-modal").classList.contains("hidden");
    if ((!preserveCheckout || !checkoutOpen) && !App.nav.isAnyPrimaryModalOpen() && !App.nav.isExitConfirmOpen()) {
      document.body.style.overflow = "";
    }
    if (!options.skipHistory) {
      App.nav.unwindKinds(["customer"]);
    }
  }

  function handleCustomerOrderSubmit(e) {
    e.preventDefault();
    if (App.state.isSubmittingOrder) return;
    if (!validateOrderReadyForCustomerStep()) {
      closeCustomerModal(true);
      return;
    }

    const inputEl = document.getElementById("customer-name-input");
    const parsed = validateAndNormalizeCustomerName(inputEl?.value);
    if (!parsed.valid) {
      setCustomerNameError(parsed.error);
      inputEl?.focus();
      return;
    }

    App.state.isSubmittingOrder = true;
    const continueBtn = document.getElementById("customer-continue-btn");
    if (continueBtn) continueBtn.disabled = true;

    App.state.customerName = parsed.value;
    if (inputEl) inputEl.value = parsed.value;
    closeCustomerModal(true, { skipHistory: true });
    launchWhatsAppOrder(parsed.value);
  }

  function launchWhatsAppOrder(customerName = "") {
    if (!validateOrderReadyForCustomerStep()) {
      App.state.isSubmittingOrder = false;
      return;
    }

    const verifiedName = String(customerName || App.state.customerName || "").trim();
    if (!verifiedName) {
      App.state.isSubmittingOrder = false;
      openCustomerModal();
      return;
    }

    const t = App.language.t;
    const waDigits = App.utils.sanitizePhoneDigits(App.config.whatsappNumber);
    const notes = (document.getElementById("order-notes-input")?.value || "").trim();
    const snapshot = createOrderSnapshot(notes, verifiedName);
    App.state.lastOrderSnapshot = snapshot;

    const message = buildWhatsAppOrderMessage(snapshot);
    const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`;

    App.state.lastPreparedMessage = message;
    App.state.lastPreparedWhatsAppUrl = waUrl;

    document.getElementById("whatsapp-message-preview").textContent = message;
    document.getElementById("reopen-whatsapp-link").href = waUrl;

    const refEl = document.getElementById("handoff-ref-note");
    if (refEl) {
      refEl.textContent = `${t("clientRefLabel")} ${snapshot.refCode}`;
      refEl.classList.remove("hidden");
    }

    const handoffUpiEl = document.getElementById("handoff-counter-upi-ref");
    if (handoffUpiEl) {
      const upi = String(App.config.upiId || "").trim();
      if (upi) {
        handoffUpiEl.textContent = `${t("counterUpiRefLabel")} ${upi}`;
        handoffUpiEl.classList.remove("hidden");
      } else {
        handoffUpiEl.classList.add("hidden");
      }
    }

    App.cart.setModalView("view-whatsapp-handoff", t("handoffTitle"), snapshot.tableLabel);
    if (App.nav.getCurrentKind() === "customer") {
      App.nav.replaceState({ kind: "handoff" });
    } else {
      App.nav.pushState({ kind: "handoff" });
    }

    const popupNoteEl = document.getElementById("handoff-popup-note");
    let opened = null;
    try {
      opened = window.open(waUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      opened = null;
    }
    if (popupNoteEl) {
      popupNoteEl.classList.toggle("hidden", Boolean(opened));
    }
    if (!opened) {
      App.ui.showToast("Tap 'Open WhatsApp Again' to open WhatsApp.");
    }

    App.state.isSubmittingOrder = false;
  }

  App.whatsapp = {
    createOrderSnapshot,
    buildWhatsAppOrderMessage,
    setCustomerNameError,
    validateOrderReadyForCustomerStep,
    openCustomerModal,
    closeCustomerModal,
    handleCustomerOrderSubmit,
    launchWhatsAppOrder
  };
})(window.RestaurantApp = window.RestaurantApp || {});
