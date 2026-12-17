/* ==========================================================================
   MENU RENDERING, PROMO BANNER & POPULAR DISHES MODULE
   ========================================================================== */

((App) => {
  let menuByIdCacheRef = null;
  let menuByIdCacheMap = new Map();

  function getMenuById(dishId) {
    if (menuByIdCacheRef !== App.config.menu) {
      menuByIdCacheRef = App.config.menu;
      menuByIdCacheMap = new Map();
      if (Array.isArray(App.config.menu)) {
        App.config.menu.forEach((item) => {
          if (item && item.id !== undefined) menuByIdCacheMap.set(item.id, item);
        });
      }
    }
    return menuByIdCacheMap.get(dishId) || null;
  }

  function isDishCustomizable(dish) {
    return (Array.isArray(dish.sizes) && dish.sizes.length > 0) ||
      (Array.isArray(dish.addons) && dish.addons.length > 0);
  }

  function buildDishCardActionControl(item, qty, addBtnClass = "btn-add-dish") {
    const t = App.language.t;
    const dishName = App.language.getDishLocalizedName(item);
    if (!item.available) {
      const unavailPill = document.createElement("span");
      unavailPill.className = "unavailable-pill";
      unavailPill.textContent = t("soldOut");
      return unavailPill;
    }

    const customizable = isDishCustomizable(item);
    if (qty === 0) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = addBtnClass;
      addBtn.textContent = t("addBtn");
      addBtn.setAttribute("aria-label", `Add ${dishName}`);
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (customizable) {
          App.customization.openCustomizeModal(item.id);
        } else {
          App.cart.addCustomizedItemToCart(item.id);
        }
      });
      return addBtn;
    }

    const qtyControl = document.createElement("div");
    qtyControl.className = "qty-control";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn qty-minus";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", `Remove one ${dishName}`);
    minusBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      App.cart.removeLatestDishVariant(item.id);
    });

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(qty);
    qtyVal.setAttribute("aria-label", `${dishName} quantity`);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn qty-plus";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", `Add one ${dishName}`);
    plusBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (customizable) {
        App.customization.openCustomizeModal(item.id);
      } else {
        App.cart.addCustomizedItemToCart(item.id);
      }
    });

    qtyControl.appendChild(minusBtn);
    qtyControl.appendChild(qtyVal);
    qtyControl.appendChild(plusBtn);
    return qtyControl;
  }

  function createDishCard(item) {
    const t = App.language.t;
    const formatPrice = App.billing.formatPrice;
    const qty = App.cart.getDishTotalQuantityInCart(item.id);
    const customizable = isDishCustomizable(item);

    const card = document.createElement("article");
    const isSignature = item.available && (item.badge === "bestseller" || item.badge === "recommended");
    card.className = `dish-card${isSignature ? " is-signature" : ""}${item.available ? "" : " is-unavailable is-sold-out"}`;
    card.dataset.dishId = String(item.id);

    if (item.available) {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".dish-action-slot")) return;
        App.customization.openCustomizeModal(item.id);
      });
    }

    const imgWrap = document.createElement("div");
    imgWrap.className = "dish-image-wrap is-loading";

    const img = document.createElement("img");
    img.className = "dish-image";
    img.src = item.image;
    img.alt = App.language.getDishLocalizedName(item);
    img.width = 800;
    img.height = 560;
    img.loading = "lazy";
    img.decoding = "async";
    const clearLoading = () => imgWrap.classList.remove("is-loading");
    img.addEventListener("load", clearLoading, { once: true });
    img.addEventListener("error", () => {
      clearLoading();
      img.src = "assets/veg-thali-combo.jpg";
    }, { once: true });
    if (img.complete) clearLoading();
    imgWrap.appendChild(App.utils.wrapWithWebpPicture(img, item.image));

    if (!item.available) {
      const overlay = document.createElement("div");
      overlay.className = "unavailable-overlay";
      overlay.textContent = t("soldOut");
      imgWrap.appendChild(overlay);
    }

    const body = document.createElement("div");
    body.className = "dish-body";

    const textGroup = document.createElement("div");

    const tagRow = document.createElement("div");
    tagRow.className = "dish-tag-row";

    const dietBadge = document.createElement("span");
    dietBadge.className = `diet-badge diet-badge-inline${item.veg === false ? " is-nonveg" : ""}`;
    dietBadge.title = item.veg === false ? "Non-Vegetarian" : "Vegetarian";
    tagRow.appendChild(dietBadge);

    if (item.available && (item.badge === "bestseller" || item.badge === "recommended")) {
      const featBadge = document.createElement("span");
      featBadge.className = `dish-badge-pill dish-badge-inline${item.badge === "recommended" ? " is-recommended" : ""}`;
      featBadge.textContent = item.badge === "recommended" ? t("badgeRecommended") : t("badgeBestseller");
      tagRow.appendChild(featBadge);
    }

    if (customizable && item.available) {
      const customTag = document.createElement("span");
      customTag.className = "customizable-tag";
      customTag.textContent = t("customizable");
      tagRow.appendChild(customTag);
    }

    const title = document.createElement("h3");
    title.className = "dish-name";
    title.textContent = App.language.getDishLocalizedName(item);

    const desc = document.createElement("p");
    desc.className = "dish-desc";
    desc.textContent = App.language.getDishLocalizedDesc(item);

    textGroup.appendChild(tagRow);
    textGroup.appendChild(title);
    textGroup.appendChild(desc);

    const footer = document.createElement("div");
    footer.className = "dish-footer";

    const price = document.createElement("span");
    price.className = "dish-price";
    const displayPrice = Array.isArray(item.sizes) && item.sizes.length > 0
      ? Math.min(...item.sizes.map((s) => s.price))
      : item.price;
    price.textContent = Array.isArray(item.sizes) && item.sizes.length > 1
      ? `${formatPrice(displayPrice)}+`
      : formatPrice(displayPrice);
    footer.appendChild(price);

    const actionSlot = document.createElement("div");
    actionSlot.className = "dish-action-slot";
    actionSlot.appendChild(buildDishCardActionControl(item, qty));
    footer.appendChild(actionSlot);

    body.appendChild(textGroup);
    body.appendChild(footer);
    card.appendChild(imgWrap);
    card.appendChild(body);
    return card;
  }

  function buildSignatureCard(item) {
    const t = App.language.t;
    const formatPrice = App.billing.formatPrice;
    const card = document.createElement("article");
    card.className = "signature-card";
    card.dataset.signatureDishId = String(item.id);

    card.addEventListener("click", (e) => {
      if (e.target.closest(".sig-action-slot")) return;
      App.customization.openCustomizeModal(item.id);
    });

    const imgWrap = document.createElement("div");
    imgWrap.className = "signature-img-wrap";

    const img = document.createElement("img");
    img.className = "signature-img";
    img.src = item.image;
    img.alt = App.language.getDishLocalizedName(item);
    img.width = 800;
    img.height = 560;
    img.loading = "lazy";
    img.decoding = "async";
    imgWrap.appendChild(App.utils.wrapWithWebpPicture(img, item.image));

    const dietBadge = document.createElement("span");
    dietBadge.className = `diet-badge${item.veg === false ? " is-nonveg" : ""}`;
    dietBadge.title = item.veg === false ? "Non-Vegetarian" : "Vegetarian";
    imgWrap.appendChild(dietBadge);

    const featBadge = document.createElement("span");
    featBadge.className = `dish-badge-pill${item.badge === "recommended" ? " is-recommended" : ""}`;
    featBadge.textContent = item.badge === "recommended" ? t("badgeRecommended") : t("badgeBestseller");
    imgWrap.appendChild(featBadge);

    const body = document.createElement("div");
    body.className = "signature-body";

    const top = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "signature-title";
    title.textContent = App.language.getDishLocalizedName(item);
    const desc = document.createElement("p");
    desc.className = "signature-desc";
    desc.textContent = App.language.getDishLocalizedDesc(item);
    top.appendChild(title);
    top.appendChild(desc);

    const footer = document.createElement("div");
    footer.className = "signature-footer";

    const price = document.createElement("span");
    price.className = "signature-price";
    const displayPrice = Array.isArray(item.sizes) && item.sizes.length > 0
      ? Math.min(...item.sizes.map((s) => s.price))
      : item.price;
    price.textContent = Array.isArray(item.sizes) && item.sizes.length > 1
      ? `${formatPrice(displayPrice)}+`
      : formatPrice(displayPrice);

    const actionSlot = document.createElement("div");
    actionSlot.className = "sig-action-slot";
    const customizable = isDishCustomizable(item);
    const qty = App.cart.getDishTotalQuantityInCart(item.id);
    if (qty > 0) {
      actionSlot.appendChild(buildDishCardActionControl(item, qty));
    } else {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-sig-add";
      addBtn.textContent = t("addBtn");
      addBtn.setAttribute("aria-label", `Add ${App.language.getDishLocalizedName(item)}`);
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (customizable) App.customization.openCustomizeModal(item.id);
        else App.cart.addCustomizedItemToCart(item.id);
      });
      actionSlot.appendChild(addBtn);
    }

    footer.appendChild(price);
    footer.appendChild(actionSlot);
    body.appendChild(top);
    body.appendChild(footer);
    card.appendChild(imgWrap);
    card.appendChild(body);
    return card;
  }

  function renderPromoBanner() {
    const t = App.language.t;
    const formatPrice = App.billing.formatPrice;
    const container = document.getElementById("promo-banner-card");
    const sec = document.getElementById("promo-banner-section");
    if (!container || !sec) return;
    container.replaceChildren();

    const menuItems = App.config.menu || [];
    const featured =
      menuItems.find((item) => item.available && item.todaysSpecial === true) ||
      menuItems.find((item) => item.available && item.badge === "recommended") ||
      menuItems.find((item) => item.available && item.badge === "bestseller") ||
      menuItems.find((item) => item.available);

    if (!featured) {
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");

    const content = document.createElement("div");
    content.className = "promo-content";

    const eyebrow = document.createElement("span");
    eyebrow.className = "promo-eyebrow";
    eyebrow.textContent = t("todaysSpecialBadge");

    const title = document.createElement("h2");
    title.className = "promo-title";
    title.textContent = App.language.getDishLocalizedName(featured);

    const desc = document.createElement("p");
    desc.className = "promo-desc";
    desc.textContent = App.language.getDishLocalizedDesc(featured);

    content.appendChild(eyebrow);
    content.appendChild(title);
    content.appendChild(desc);

    const activeOffers = App.coupons.getActiveOffers();
    if (activeOffers.length > 0) {
      const offersRow = document.createElement("div");
      offersRow.className = "promo-offers-row";
      activeOffers.forEach((coupon) => {
        const chip = document.createElement("span");
        chip.className = "promo-offer-chip";
        const valText = coupon.type === "percentage" ? `${coupon.value}% OFF` : `${formatPrice(coupon.value)} OFF`;
        const minText = coupon.minOrder > 0 ? ` (${formatPrice(coupon.minOrder)}+)` : "";
        chip.textContent = `${coupon.code} • ${valText}${minText}`;
        offersRow.appendChild(chip);
      });
      content.appendChild(offersRow);
    }

    const footer = document.createElement("div");
    footer.className = "promo-footer-row";

    const displayPrice = Array.isArray(featured.sizes) && featured.sizes.length > 0
      ? Math.min(...featured.sizes.map((s) => s.price))
      : featured.price;
    const priceEl = document.createElement("span");
    priceEl.className = "promo-price";
    priceEl.textContent = formatPrice(displayPrice);

    const ctaBtn = document.createElement("button");
    ctaBtn.type = "button";
    ctaBtn.className = "promo-cta-btn";
    ctaBtn.textContent = t("viewSpecialBtn");
    ctaBtn.addEventListener("click", () => App.customization.openCustomizeModal(featured.id));

    footer.appendChild(priceEl);
    footer.appendChild(ctaBtn);
    content.appendChild(footer);

    const media = document.createElement("div");
    media.className = "promo-media";
    const img = document.createElement("img");
    img.className = "promo-img";
    img.src = featured.image;
    img.alt = App.language.getDishLocalizedName(featured);
    img.width = 800;
    img.height = 560;
    img.loading = "lazy";
    img.decoding = "async";
    media.appendChild(App.utils.wrapWithWebpPicture(img, featured.image));

    container.appendChild(content);
    container.appendChild(media);
  }

  function renderChefSignatures() {
    const container = document.getElementById("signature-grid");
    const sec = document.getElementById("signature-section");
    if (!container || !sec) return;

    const picks = (App.config.menu || []).filter(
      (item) => item.available && (item.badge === "bestseller" || item.badge === "recommended")
    ).slice(0, 6);

    if (picks.length === 0) {
      container.replaceChildren();
      sec.classList.add("hidden");
      return;
    }
    sec.classList.remove("hidden");
    const frag = document.createDocumentFragment();
    picks.forEach((item) => frag.appendChild(buildSignatureCard(item)));
    container.replaceChildren(frag);
  }

  function syncDishCardQuantityUI(dishId) {
    const item = getMenuById(dishId);
    if (!item) return;
    const qty = App.cart.getDishTotalQuantityInCart(dishId);

    document.querySelectorAll(`.dish-card[data-dish-id="${dishId}"]`).forEach((card) => {
      const slot = card.querySelector(".dish-action-slot");
      if (slot) slot.replaceChildren(buildDishCardActionControl(item, qty));
    });

    const sigCard = document.querySelector(`.signature-card[data-signature-dish-id="${dishId}"]`);
    if (sigCard) {
      const sigSlot = sigCard.querySelector(".sig-action-slot");
      if (sigSlot) {
        sigSlot.replaceChildren(buildDishCardActionControl(item, qty, "btn-sig-add"));
      }
    }

    const relCard = document.querySelector(`.related-card[data-related-dish-id="${dishId}"]`);
    if (relCard) {
      const relSlot = relCard.querySelector(".related-action-slot");
      if (relSlot) {
        relSlot.replaceChildren(buildDishCardActionControl(item, qty, "btn-related-add"));
      }
    }
  }

  function renderMenu() {
    const container = document.getElementById("menu-container");
    const emptyState = document.getElementById("empty-menu-state");
    if (!container || !emptyState) return;

    const filtered = App.filters.getFilteredMenuItems();
    if (filtered.length === 0) {
      container.replaceChildren();
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    const frag = document.createDocumentFragment();
    const categories = App.filters.getOrderedCategories();
    categories.forEach((category) => {
      const itemsInCategory = filtered.filter((item) => item.category === category);
      if (itemsInCategory.length === 0) return;

      const groupSection = document.createElement("section");
      groupSection.className = "category-group";

      const heading = document.createElement("div");
      heading.className = "category-heading";

      const title = document.createElement("span");
      title.textContent = App.language.tCategory(category);

      const countBadge = document.createElement("span");
      countBadge.className = "category-count";
      countBadge.textContent = `${itemsInCategory.length}`;

      heading.appendChild(title);
      heading.appendChild(countBadge);

      const grid = document.createElement("div");
      grid.className = "menu-grid";
      const isOddCount = itemsInCategory.length % 2 === 1;
      itemsInCategory.forEach((item, idx) => {
        const card = createDishCard(item);
        if (isOddCount && idx === itemsInCategory.length - 1) {
          card.classList.add("is-odd-full-row");
        }
        grid.appendChild(card);
      });

      groupSection.appendChild(heading);
      groupSection.appendChild(grid);
      frag.appendChild(groupSection);
    });
    container.replaceChildren(frag);
  }

  App.menu = {
    getMenuById,
    isDishCustomizable,
    buildDishCardActionControl,
    createDishCard,
    buildSignatureCard,
    renderPromoBanner,
    renderChefSignatures,
    syncDishCardQuantityUI,
    renderMenu
  };
})(window.RestaurantApp = window.RestaurantApp || {});
