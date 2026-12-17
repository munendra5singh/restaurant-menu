/* ==========================================================================
   DISH DETAILS, CUSTOMIZATION MODAL & RELATED RECOMMENDATIONS MODULE
   ========================================================================== */

((App) => {
  const FALLBACK_CATEGORY_COMPLEMENTS = {
    "Starters": ["Indian Breads", "Beverages", "Main Course", "Chinese Food"],
    "Soups": ["Starters", "Chinese Food", "Snacks", "Main Course"],
    "Main Course": ["Indian Breads", "Rice and Biryani", "Beverages", "Desserts"],
    "Indian Breads": ["Main Course", "Rice and Biryani", "Starters", "Beverages"],
    "Rice and Biryani": ["Starters", "Main Course", "Beverages", "Desserts"],
    "Chinese Food": ["Soups", "Starters", "Beverages", "Snacks"],
    "Snacks": ["Beverages", "Chinese Food", "Starters", "Desserts"],
    "Beverages": ["Snacks", "Starters", "Desserts", "Rice and Biryani"],
    "Desserts": ["Beverages", "Main Course", "Rice and Biryani", "Starters"],
    "Special Combos": ["Beverages", "Desserts", "Starters", "Indian Breads"]
  };

  function getCategoryComplements(category) {
    if (Array.isArray(window.MENU_CATEGORIES)) {
      const catMeta = window.MENU_CATEGORIES.find((c) => c && c.name === category);
      if (catMeta && Array.isArray(catMeta.complements)) return catMeta.complements;
    }
    return FALLBACK_CATEGORY_COMPLEMENTS[category] || [];
  }

  function getRecommendedDishes(currentDish, limit = 6) {
    if (!currentDish) return [];
    const complements = getCategoryComplements(currentDish.category);
    const keywords = Array.isArray(window.RECOMMENDATION_KEYWORDS)
      ? window.RECOMMENDATION_KEYWORDS
      : ["paneer", "chicken", "tikka", "biryani", "naan", "roti", "soup", "noodles", "manchurian", "roll", "masala", "kebab", "dal", "rice"];
    const sourceText = `${currentDish.name || ""} ${currentDish.description || ""}`.toLowerCase();
    const sourceWords = keywords.filter((kw) => sourceText.includes(kw));

    return (App.config.menu || [])
      .filter((item) => item && item.available && item.id !== currentDish.id)
      .map((item) => {
        let score = 0;
        if (item.category === currentDish.category) {
          score += 100;
        } else {
          const compIdx = complements.indexOf(item.category);
          if (compIdx !== -1) {
            score += 56 - compIdx * 8;
          }
        }

        if (Boolean(item.veg) === Boolean(currentDish.veg)) {
          score += 30;
        }

        const targetText = `${item.name || ""} ${item.description || ""}`.toLowerCase();
        sourceWords.forEach((kw) => {
          if (targetText.includes(kw)) score += 16;
        });

        if (item.badge === "bestseller") score += 10;
        else if (item.badge === "recommended") score += 6;

        return { item, score };
      })
      .sort((a, b) => b.score - a.score || a.item.id - b.item.id)
      .slice(0, limit)
      .map((entry) => entry.item);
  }

  function buildRelatedDishCard(item) {
    const formatPrice = App.billing.formatPrice;
    const card = document.createElement("article");
    card.className = "related-card";
    card.dataset.relatedDishId = String(item.id);

    card.addEventListener("click", (e) => {
      if (e.target.closest(".related-action-slot")) return;
      openCustomizeModal(item.id);
    });

    const imgWrap = document.createElement("div");
    imgWrap.className = "related-img-wrap";

    const img = document.createElement("img");
    img.className = "related-img";
    img.src = item.image;
    img.alt = App.language.getDishLocalizedName(item);
    img.width = 800;
    img.height = 560;
    img.loading = "lazy";
    img.decoding = "async";
    imgWrap.appendChild(App.utils.wrapWithWebpPicture(img, item.image));

    const dietDot = document.createElement("span");
    dietDot.className = `related-diet-badge${item.veg === false ? " is-nonveg" : ""}`;
    dietDot.title = item.veg === false ? "Non-Vegetarian" : "Vegetarian";
    imgWrap.appendChild(dietDot);

    const body = document.createElement("div");
    body.className = "related-body";

    const title = document.createElement("h4");
    title.className = "related-title";
    title.textContent = App.language.getDishLocalizedName(item);

    const footer = document.createElement("div");
    footer.className = "related-footer";

    const price = document.createElement("span");
    price.className = "related-price";
    const displayPrice = Array.isArray(item.sizes) && item.sizes.length > 0
      ? Math.min(...item.sizes.map((s) => s.price))
      : item.price;
    price.textContent = Array.isArray(item.sizes) && item.sizes.length > 1
      ? `${formatPrice(displayPrice)}+`
      : formatPrice(displayPrice);

    const actionSlot = document.createElement("div");
    actionSlot.className = "related-action-slot";
    actionSlot.appendChild(
      App.menu.buildDishCardActionControl(item, App.cart.getDishTotalQuantityInCart(item.id), "btn-related-add")
    );

    footer.appendChild(price);
    footer.appendChild(actionSlot);
    body.appendChild(title);
    body.appendChild(footer);
    card.appendChild(imgWrap);
    card.appendChild(body);
    return card;
  }

  function renderRelatedDishes(currentDish) {
    const sec = document.getElementById("pdp-related-section");
    const grid = document.getElementById("pdp-related-grid");
    if (!sec || !grid) return;

    const heading = sec.querySelector(".pdp-related-heading");
    if (heading) heading.textContent = App.language.t("youMayAlsoLike");

    const recommendations = getRecommendedDishes(currentDish, 6);
    if (recommendations.length === 0) {
      grid.replaceChildren();
      sec.classList.add("hidden");
      return;
    }

    const frag = document.createDocumentFragment();
    recommendations.forEach((rec) => frag.appendChild(buildRelatedDishCard(rec)));
    grid.replaceChildren(frag);
    grid.scrollLeft = 0;
    sec.classList.remove("hidden");
  }

  function openCustomizeModal(dishId, options = {}) {
    const t = App.language.t;
    const formatPrice = App.billing.formatPrice;
    const dish = App.menu.getMenuById(dishId);
    if (!dish || !dish.available) return;
    App.ui.hideToast();
    App.state.customizingDishId = dishId;
    App.state.customizingQty = 1;

    const errEl = document.getElementById("customize-error");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("hidden");
    }

    const dishImg = document.getElementById("customize-dish-image");
    if (dishImg) {
      const webpPath = App.utils.toWebpAssetPath(dish.image);
      dishImg.onerror = () => {
        dishImg.onerror = null;
        dishImg.src = dish.image;
      };
      dishImg.src = webpPath || dish.image;
      dishImg.alt = App.language.getDishLocalizedName(dish);
    }
    const dietBadge = document.getElementById("customize-diet-badge");
    if (dietBadge) {
      dietBadge.className = `diet-badge diet-badge-inline${dish.veg === false ? " is-nonveg" : ""}`;
    }

    const featBadge = document.getElementById("customize-featured-badge");
    if (featBadge) {
      if (dish.badge === "bestseller" || dish.badge === "recommended") {
        featBadge.className = `dish-badge-pill dish-badge-inline${dish.badge === "recommended" ? " is-recommended" : ""}`;
        featBadge.textContent = dish.badge === "recommended" ? t("badgeRecommended") : t("badgeBestseller");
        featBadge.classList.remove("hidden");
      } else {
        featBadge.classList.add("hidden");
      }
    }

    const catPill = document.getElementById("customize-category-pill");
    if (catPill) catPill.textContent = App.language.tCategory(dish.category);

    const unitPriceEl = document.getElementById("customize-unit-price");
    if (unitPriceEl) {
      const baseDisplay = Array.isArray(dish.sizes) && dish.sizes.length > 0
        ? Math.min(...dish.sizes.map((s) => s.price))
        : dish.price;
      unitPriceEl.textContent = formatPrice(baseDisplay);
    }

    const notesInput = document.getElementById("customize-notes-input");
    if (notesInput) {
      notesInput.value = "";
      notesInput.placeholder = t("pdpNotesPlaceholder");
    }

    document.getElementById("customize-modal-title").textContent = App.language.getDishLocalizedName(dish);
    document.getElementById("customize-dish-desc").textContent = App.language.getDishLocalizedDesc(dish);
    document.getElementById("customize-qty-value").textContent = "1";

    const sizesSec = document.getElementById("customize-sizes-section");
    const sizesList = document.getElementById("customize-sizes-list");
    sizesList.replaceChildren();

    if (Array.isArray(dish.sizes) && dish.sizes.length > 0) {
      sizesSec.classList.remove("hidden");
      dish.sizes.forEach((sz, idx) => {
        const label = document.createElement("label");
        label.className = "customize-option-row";

        const left = document.createElement("span");
        left.className = "customize-option-left";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "custom-size";
        radio.value = sz.id;
        radio.checked = idx === 0;
        radio.addEventListener("change", () => {
          if (errEl) errEl.classList.add("hidden");
          updateCustomizeModalTotal();
        });

        const text = document.createElement("span");
        text.textContent = App.state.lang === "hi" && sz.nameHi ? sz.nameHi : sz.name;
        left.appendChild(radio);
        left.appendChild(text);

        const price = document.createElement("strong");
        price.textContent = formatPrice(sz.price);

        label.appendChild(left);
        label.appendChild(price);
        sizesList.appendChild(label);
      });
    } else {
      sizesSec.classList.add("hidden");
    }

    const addonsSec = document.getElementById("customize-addons-section");
    const addonsList = document.getElementById("customize-addons-list");
    addonsList.replaceChildren();

    if (Array.isArray(dish.addons) && dish.addons.length > 0) {
      addonsSec.classList.remove("hidden");
      dish.addons.forEach((ad) => {
        const label = document.createElement("label");
        label.className = "customize-option-row";

        const left = document.createElement("span");
        left.className = "customize-option-left";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.name = "custom-addon";
        cb.value = ad.id;
        cb.addEventListener("change", updateCustomizeModalTotal);

        const text = document.createElement("span");
        text.textContent = App.state.lang === "hi" && ad.nameHi ? ad.nameHi : ad.name;
        left.appendChild(cb);
        left.appendChild(text);

        const price = document.createElement("strong");
        price.textContent = `+${formatPrice(ad.price)}`;

        label.appendChild(left);
        label.appendChild(price);
        addonsList.appendChild(label);
      });
    } else {
      addonsSec.classList.add("hidden");
    }

    updateCustomizeModalTotal();
    renderRelatedDishes(dish);
    const scrollBody = document.querySelector("#customize-modal .pdp-scroll-body");
    if (scrollBody) scrollBody.scrollTop = 0;
    document.getElementById("customize-modal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (!options.skipHistory) {
      App.nav.pushState({ kind: "customize", dishId });
    }
  }

  function getSelectedCustomizationFromModal(validateRequired = false) {
    const dish = App.menu.getMenuById(App.state.customizingDishId);
    if (!dish) return null;

    const sizeRadio = document.querySelector('#customize-sizes-list input[type="radio"]:checked');
    const sizeId = sizeRadio ? sizeRadio.value : "";

    if (validateRequired && Array.isArray(dish.sizes) && dish.sizes.length > 0 && !sizeId) {
      const errEl = document.getElementById("customize-error");
      if (errEl) {
        errEl.textContent = App.language.t("sizeRequiredError");
        errEl.classList.remove("hidden");
      }
      return null;
    }

    const addonBoxes = document.querySelectorAll('#customize-addons-list input[type="checkbox"]:checked');
    const addonIds = Array.from(addonBoxes).map((b) => b.value);
    const note = (document.getElementById("customize-notes-input")?.value || "").trim();

    const preview = App.cart.createCartEntryFromSelection(dish, sizeId, addonIds, 1, note);
    return { dish, sizeId, addonIds, note, unitPrice: preview.unitPrice, qty: App.state.customizingQty || 1 };
  }

  function updateCustomizeModalTotal() {
    const sel = getSelectedCustomizationFromModal();
    if (!sel) return;
    document.getElementById("customize-qty-value").textContent = String(sel.qty);
    document.getElementById("customize-price-total").textContent =
      App.billing.formatPrice(App.utils.round2(sel.unitPrice * sel.qty));
  }

  function closeCustomizeModal(options = {}) {
    const modal = document.getElementById("customize-modal");
    const wasOpen = Boolean(modal && !modal.classList.contains("hidden"));
    if (modal) modal.classList.add("hidden");
    if (!App.nav.isAnyPrimaryModalOpen() && !App.nav.isExitConfirmOpen()) {
      document.body.style.overflow = "";
    }
    App.state.customizingDishId = null;
    App.state.customizingQty = 1;
    if (wasOpen && !options.skipHistory) {
      App.nav.unwindKinds(["customize"]);
    }
  }

  App.customization = {
    getRecommendedDishes,
    buildRelatedDishCard,
    renderRelatedDishes,
    openCustomizeModal,
    getSelectedCustomizationFromModal,
    updateCustomizeModalTotal,
    closeCustomizeModal
  };
})(window.RestaurantApp = window.RestaurantApp || {});
