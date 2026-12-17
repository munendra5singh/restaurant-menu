/* ==========================================================================
   SESSION & TABLE-SEPARATED CART + CHECKOUT DRAWER MODULE
   ========================================================================== */

((App) => {
  function ensureClientReferenceCode() {
    if (App.state.clientRefCode) return App.state.clientRefCode;

    let codeHex = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(4);
      window.crypto.getRandomValues(bytes);
      codeHex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    } else {
      codeHex = Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, "0");
    }

    App.state.clientRefCode = `REF-${codeHex}`;
    saveCartToStorage();
    return App.state.clientRefCode;
  }

  function resetClientReferenceCode() {
    App.state.clientRefCode = "";
  }

  function getCartStorageKey() {
    const tableScope = App.state.tableSelection !== null ? `table_${App.state.tableSelection}` : "direct";
    return `${App.constants.CART_KEY_PREFIX}${App.state.sessionId}:${tableScope}`;
  }

  function buildLineKey(dishId, sizeId = "", addonIds = [], note = "") {
    const sortedAddons = [...addonIds].sort().join(",");
    const cleanNote = String(note || "").trim();
    return cleanNote
      ? `${dishId}::${sizeId || ""}::${sortedAddons}::${cleanNote}`
      : `${dishId}::${sizeId || ""}::${sortedAddons}`;
  }

  function saveCartToStorage() {
    const items = [];
    App.state.cart.forEach((entry) => {
      if (entry.qty > 0) {
        items.push({
          dishId: entry.dishId,
          sizeId: entry.sizeId,
          addonIds: entry.addonIds,
          note: entry.note || "",
          qty: entry.qty
        });
      }
    });
    App.utils.safeStorageSet(
      window.localStorage,
      getCartStorageKey(),
      JSON.stringify({
        updatedAt: Date.now(),
        refCode: App.state.clientRefCode,
        items
      })
    );
  }

  function createCartEntryFromSelection(dish, sizeId = "", addonIds = [], qty = 1, note = "") {
    let basePrice = dish.price;
    let sizeName = "";
    let resolvedSizeId = "";

    if (Array.isArray(dish.sizes) && dish.sizes.length > 0) {
      const chosenSize = dish.sizes.find((s) => s.id === sizeId) || dish.sizes[0];
      resolvedSizeId = chosenSize.id;
      sizeName = App.state.lang === "hi" && chosenSize.nameHi ? chosenSize.nameHi : chosenSize.name;
      basePrice = chosenSize.price;
    }

    const chosenAddons = [];
    let addonsTotal = 0;
    if (Array.isArray(dish.addons) && Array.isArray(addonIds)) {
      addonIds.forEach((aid) => {
        const addon = dish.addons.find((a) => a.id === aid);
        if (addon) {
          chosenAddons.push({
            id: addon.id,
            name: addon.name,
            nameHi: addon.nameHi || addon.name,
            price: addon.price
          });
          addonsTotal += addon.price;
        }
      });
    }

    const cleanNote = String(note || "").trim();
    const lineKey = buildLineKey(dish.id, resolvedSizeId, chosenAddons.map((a) => a.id), cleanNote);
    return {
      lineKey,
      dishId: dish.id,
      sizeId: resolvedSizeId,
      sizeName,
      addonIds: chosenAddons.map((a) => a.id),
      addons: chosenAddons,
      note: cleanNote,
      unitPrice: App.utils.round2(basePrice + addonsTotal),
      qty
    };
  }

  function loadCartFromStorage() {
    App.state.cart.clear();
    App.state.clientRefCode = "";
    App.state.appliedCoupon = null;

    const raw = App.utils.safeStorageGet(window.localStorage, getCartStorageKey());
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return;

      if (typeof parsed.updatedAt === "number" && Date.now() - parsed.updatedAt > App.constants.CART_MAX_AGE_MS) {
        App.utils.safeStorageRemove(window.localStorage, getCartStorageKey());
        return;
      }

      if (typeof parsed.refCode === "string" && parsed.refCode) {
        App.state.clientRefCode = parsed.refCode;
      }

      parsed.items.forEach((item) => {
        if (!item || typeof item.dishId !== "number" || typeof item.qty !== "number") return;
        const dish = App.menu.getMenuById(item.dishId);
        const safeQty = Math.floor(item.qty);
        if (dish && safeQty > 0) {
          const entry = createCartEntryFromSelection(dish, item.sizeId || "", item.addonIds || [], safeQty, item.note || "");
          App.state.cart.set(entry.lineKey, entry);
        }
      });
    } catch (err) {
      // Ignore malformed storage
    }
  }

  function getCartUnavailableItems() {
    const unavailable = [];
    App.state.cart.forEach((entry) => {
      const dish = App.menu.getMenuById(entry.dishId);
      if (!dish || !dish.available) {
        unavailable.push({
          entry,
          dishName: dish ? App.language.getDishLocalizedName(dish) : `Item #${entry.dishId}`
        });
      }
    });
    return unavailable;
  }

  function getDishTotalQuantityInCart(dishId) {
    let total = 0;
    App.state.cart.forEach((entry) => {
      if (entry.dishId === dishId) total += entry.qty;
    });
    return total;
  }

  function addCustomizedItemToCart(dishId, sizeId = "", addonIds = [], qtyToAdd = 1, note = "") {
    const dish = App.menu.getMenuById(dishId);
    if (!dish || !dish.available) {
      App.ui.showToast(`${dish ? App.language.getDishLocalizedName(dish) : "Item"} is sold out.`);
      return;
    }

    const safeQty = Math.max(1, Math.floor(Number(qtyToAdd) || 1));
    const created = createCartEntryFromSelection(dish, sizeId, addonIds, safeQty, note);
    const existing = App.state.cart.get(created.lineKey);
    if (existing) {
      existing.qty += safeQty;
    } else {
      App.state.cart.set(created.lineKey, created);
    }

    saveCartToStorage();
    App.menu.syncDishCardQuantityUI(dishId);
    renderFloatingCartBar();
    const suffix = safeQty > 1 ? ` × ${safeQty}` : "";
    App.ui.showToast(
      `Added ${App.language.getDishLocalizedName(dish)}${suffix} (${App.billing.formatPrice(App.utils.round2(created.unitPrice * safeQty))})`
    );
  }

  function removeCartLine(lineKey) {
    const entry = App.state.cart.get(lineKey);
    if (!entry) return;
    const dish = App.menu.getMenuById(entry.dishId);
    App.state.cart.delete(lineKey);
    if (App.state.cart.size === 0) {
      resetClientReferenceCode();
      App.state.appliedCoupon = null;
    }
    saveCartToStorage();
    if (dish) App.menu.syncDishCardQuantityUI(dish.id);
    renderFloatingCartBar();
  }

  function updateLineQuantity(lineKey, delta) {
    const entry = App.state.cart.get(lineKey);
    if (!entry) return;
    const dish = App.menu.getMenuById(entry.dishId);
    if (delta > 0 && (!dish || !dish.available)) {
      App.ui.showToast(`${dish ? App.language.getDishLocalizedName(dish) : "Item"} is sold out.`);
      return;
    }

    const nextQty = Math.max(0, entry.qty + delta);
    if (nextQty === 0) {
      App.state.cart.delete(lineKey);
    } else {
      entry.qty = nextQty;
    }

    if (App.state.cart.size === 0) {
      resetClientReferenceCode();
      App.state.appliedCoupon = null;
    }

    saveCartToStorage();
    if (dish) App.menu.syncDishCardQuantityUI(dish.id);
    renderFloatingCartBar();
  }

  function removeLatestDishVariant(dishId) {
    let targetKey = null;
    App.state.cart.forEach((entry, key) => {
      if (entry.dishId === dishId) targetKey = key;
    });
    if (targetKey) {
      updateLineQuantity(targetKey, -1);
    }
  }

  function clearCart() {
    App.state.cart.clear();
    App.state.appliedCoupon = null;
    resetClientReferenceCode();
    saveCartToStorage();
    App.menu.renderChefSignatures();
    App.menu.renderMenu();
    renderFloatingCartBar();
  }

  function renderFloatingCartBar() {
    const bar = document.getElementById("floating-cart-bar");
    const countEl = document.getElementById("cart-bar-count");
    const totalEl = document.getElementById("cart-bar-total");
    if (!bar || !countEl || !totalEl) return;

    const bill = App.billing.calculateOrderBill();
    if (bill.totalItems === 0) {
      bar.classList.add("hidden");
      return;
    }

    const t = App.language.t;
    const label = bill.totalItems === 1 ? t("itemSingular") : t("itemPlural");
    countEl.textContent = `${bill.totalItems} ${label}`;
    totalEl.textContent = App.billing.formatPrice(bill.grandTotal);
    bar.classList.remove("hidden");
  }

  function setModalView(viewId, title, subtitle = "") {
    const views = ["view-order-summary", "view-whatsapp-handoff"];
    views.forEach((id) => {
      document.getElementById(id).classList.toggle("hidden", id !== viewId);
    });
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-subtitle").textContent = subtitle;
  }

  function renderOrderSummaryModal() {
    const t = App.language.t;
    const formatPrice = App.billing.formatPrice;
    const bill = App.billing.calculateOrderBill();
    const tableLabel = App.settings.getTableDisplayLabel();

    const restNameEl = document.getElementById("summary-restaurant-name");
    if (restNameEl) restNameEl.textContent = App.config.restaurantName;

    const emptyBox = document.getElementById("modal-empty-cart");
    const itemsSection = document.getElementById("checkout-items-section");
    const stickyFooter = document.getElementById("cart-sticky-footer");

    if (bill.totalItems === 0) {
      emptyBox.classList.remove("hidden");
      itemsSection.classList.add("hidden");
      if (stickyFooter) stickyFooter.classList.add("hidden");
      setModalView("view-order-summary", t("cartTitle"), tableLabel);
      return;
    }

    emptyBox.classList.add("hidden");
    itemsSection.classList.remove("hidden");
    if (stickyFooter) stickyFooter.classList.remove("hidden");

    const listEl = document.getElementById("summary-items-list");
    const listFrag = document.createDocumentFragment();

    bill.lineItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item-row";
      row.setAttribute("role", "listitem");

      const thumb = document.createElement("img");
      thumb.className = "cart-item-thumb";
      thumb.src = item.dish.image;
      thumb.alt = App.language.getDishLocalizedName(item.dish);
      thumb.width = 64;
      thumb.height = 64;
      thumb.loading = "lazy";
      thumb.decoding = "async";

      const info = document.createElement("div");
      info.className = "cart-item-info";

      const title = document.createElement("div");
      title.className = "cart-item-title";
      title.textContent = App.language.getDishLocalizedName(item.dish);
      info.appendChild(title);

      if (!item.available) {
        const soldBadge = document.createElement("span");
        soldBadge.className = "summary-item-sub is-soldout-note";
        soldBadge.textContent = `${t("soldOut")} — remove before sending`;
        info.appendChild(soldBadge);
      }
      if (item.sizeName) {
        const sizeSub = document.createElement("span");
        sizeSub.className = "summary-item-sub";
        const sizeObj = Array.isArray(item.dish.sizes)
          ? item.dish.sizes.find((s) => s.id === item.sizeId)
          : null;
        const localizedSize = sizeObj && App.state.lang === "hi" && sizeObj.nameHi ? sizeObj.nameHi : item.sizeName;
        sizeSub.textContent = `${t("sizeLabel")}: ${localizedSize}`;
        info.appendChild(sizeSub);
      }
      if (item.addons.length > 0) {
        const addonsSub = document.createElement("span");
        addonsSub.className = "summary-item-sub";
        addonsSub.textContent = `${t("addonsLabel")}: ${item.addons.map((a) => (App.state.lang === "hi" && a.nameHi ? a.nameHi : a.name)).join(", ")}`;
        info.appendChild(addonsSub);
      }
      if (item.note) {
        const noteSub = document.createElement("span");
        noteSub.className = "summary-item-sub";
        noteSub.textContent = `${t("itemNoteLabel")}: ${item.note}`;
        info.appendChild(noteSub);
      }

      const bottomRow = document.createElement("div");
      bottomRow.className = "cart-item-bottom";

      const qtyCtrl = document.createElement("div");
      qtyCtrl.className = "inline-qty-control";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "inline-qty-btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Decrease quantity of ${App.language.getDishLocalizedName(item.dish)}`);
      minusBtn.addEventListener("click", () => {
        updateLineQuantity(item.lineKey, -1);
        renderOrderSummaryModal();
      });

      const qtySpan = document.createElement("span");
      qtySpan.className = "inline-qty-val";
      qtySpan.textContent = String(item.qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "inline-qty-btn";
      plusBtn.textContent = "+";
      plusBtn.disabled = !item.available;
      plusBtn.setAttribute("aria-label", `Increase quantity of ${App.language.getDishLocalizedName(item.dish)}`);
      plusBtn.addEventListener("click", () => {
        updateLineQuantity(item.lineKey, 1);
        renderOrderSummaryModal();
      });

      qtyCtrl.appendChild(minusBtn);
      qtyCtrl.appendChild(qtySpan);
      qtyCtrl.appendChild(plusBtn);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cart-remove-btn";
      removeBtn.textContent = t("removeBtn");
      removeBtn.addEventListener("click", () => {
        removeCartLine(item.lineKey);
        renderOrderSummaryModal();
      });

      bottomRow.appendChild(qtyCtrl);
      bottomRow.appendChild(removeBtn);
      info.appendChild(bottomRow);

      const priceCol = document.createElement("div");
      priceCol.className = "cart-item-price-col";

      const linePrice = document.createElement("span");
      linePrice.className = "cart-item-price";
      linePrice.textContent = formatPrice(item.lineTotal);

      const unitMeta = document.createElement("span");
      unitMeta.className = "cart-item-unit";
      unitMeta.textContent = `${formatPrice(item.unitPrice)} × ${item.qty}`;

      priceCol.appendChild(linePrice);
      priceCol.appendChild(unitMeta);

      row.appendChild(App.utils.wrapWithWebpPicture(thumb, item.dish.image));
      row.appendChild(info);
      row.appendChild(priceCol);
      listFrag.appendChild(row);
    });
    listEl.replaceChildren(listFrag);

    document.getElementById("summary-total-items").textContent = String(bill.totalItems);
    document.getElementById("summary-subtotal").textContent = formatPrice(bill.subtotal);

    document.getElementById("row-gst").classList.toggle("hidden", bill.gstAmount <= 0);
    document.getElementById("summary-gst-label").textContent = `GST (${bill.gstPct}%)`;
    document.getElementById("summary-gst").textContent = formatPrice(bill.gstAmount);

    document.getElementById("row-service-charge").classList.toggle("hidden", bill.serviceCharge <= 0);
    document.getElementById("summary-sc-label").textContent = `Service Charge (${bill.scPct}%)`;
    document.getElementById("summary-sc").textContent = formatPrice(bill.serviceCharge);

    const grandFormatted = formatPrice(bill.grandTotal);
    document.getElementById("summary-grand-total").textContent = grandFormatted;
    const footerTotalEl = document.getElementById("footer-grand-total");
    if (footerTotalEl) footerTotalEl.textContent = grandFormatted;

    const avail = App.settings.getOrderingAvailability();
    const unavailableItems = getCartUnavailableItems();
    const closedWarnEl = document.getElementById("closed-checkout-warning");
    const sendBtn = document.getElementById("send-order-btn");

    let blockReason = "";
    if (!avail.canOrder) {
      blockReason = `Ordering is currently unavailable (${avail.nextOpeningText}).`;
    } else if (unavailableItems.length > 0) {
      blockReason = `Remove sold-out item(s) before sending: ${unavailableItems.map((u) => u.dishName).join(", ")}.`;
    }

    closedWarnEl.textContent = blockReason;
    closedWarnEl.classList.toggle("hidden", !blockReason);
    sendBtn.disabled = Boolean(blockReason);

    setModalView("view-order-summary", t("cartTitle"), tableLabel);
  }

  function openCheckoutModal(options = {}) {
    App.ui.hideToast();
    renderOrderSummaryModal();
    document.getElementById("checkout-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (!options.skipHistory) {
      App.nav.pushState({ kind: "cart" });
    }
  }

  function closeCheckoutModal(options = {}) {
    const modal = document.getElementById("checkout-modal");
    const wasOpen = Boolean(modal && !modal.classList.contains("hidden"));
    if (modal) modal.classList.add("hidden");
    const customerModal = document.getElementById("customer-modal");
    if (customerModal && !customerModal.classList.contains("hidden")) {
      App.whatsapp.closeCustomerModal(false, { skipHistory: true });
    }
    if (!App.nav.isAnyPrimaryModalOpen() && !App.nav.isExitConfirmOpen()) {
      document.body.style.overflow = "";
    }
    if (wasOpen && !options.skipHistory) {
      App.nav.unwindKinds(["cart", "handoff", "customer", "confirm"]);
    }
  }

  App.cart = {
    ensureClientReferenceCode,
    resetClientReferenceCode,
    getCartStorageKey,
    buildLineKey,
    saveCartToStorage,
    createCartEntryFromSelection,
    loadCartFromStorage,
    getCartUnavailableItems,
    getDishTotalQuantityInCart,
    addCustomizedItemToCart,
    removeCartLine,
    updateLineQuantity,
    removeLatestDishVariant,
    clearCart,
    renderFloatingCartBar,
    setModalView,
    renderOrderSummaryModal,
    openCheckoutModal,
    closeCheckoutModal
  };
})(window.RestaurantApp = window.RestaurantApp || {});
