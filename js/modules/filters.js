/* ==========================================================================
   CATEGORIES & DIETARY FILTERING MODULE
   ========================================================================== */

((App) => {
  const FALLBACK_CATEGORY_THUMBNAILS = {
    "All": "assets/hero-feast.jpg",
    "Starters": "assets/paneer-tikka.jpg",
    "Soups": "assets/tomato-soup.jpg",
    "Main Course": "assets/butter-chicken.jpg",
    "Indian Breads": "assets/garlic-naan.jpg",
    "Rice and Biryani": "assets/veg-biryani.jpg",
    "Chinese Food": "assets/hakka-noodles.jpg",
    "Snacks": "assets/paneer-pizza.jpg",
    "Beverages": "assets/mango-lassi.jpg",
    "Desserts": "assets/gulab-jamun.jpg",
    "Special Combos": "assets/veg-thali-combo.jpg"
  };

  function getOrderedCategories() {
    const categories = [];
    (App.config.menu || []).forEach((item) => {
      if (item && item.category && !categories.includes(item.category)) {
        categories.push(item.category);
      }
    });
    return categories;
  }

  function getCategoryThumbnail(category) {
    if (category === "All") return FALLBACK_CATEGORY_THUMBNAILS.All;
    if (Array.isArray(window.MENU_CATEGORIES)) {
      const catMeta = window.MENU_CATEGORIES.find((c) => c && c.name === category);
      if (catMeta && catMeta.thumbnail) return catMeta.thumbnail;
    }
    if (FALLBACK_CATEGORY_THUMBNAILS[category]) return FALLBACK_CATEGORY_THUMBNAILS[category];
    const match = (App.config.menu || []).find((item) => item.category === category && item.image);
    return match ? match.image : "assets/hero-feast.jpg";
  }

  function getFilteredMenuItems() {
    return (App.config.menu || []).filter((item) => {
      if (App.state.dietFilter === "veg" && item.veg === false) return false;
      if (App.state.dietFilter === "nonveg" && item.veg !== false) return false;
      return true;
    });
  }

  function renderCategoryTabs(scrollActive = false) {
    const container = document.getElementById("category-tabs");
    if (!container) return;

    const frag = document.createDocumentFragment();
    let activeBtn = null;
    const categories = ["All", ...getOrderedCategories()];
    categories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-tab";
      btn.role = "tab";
      btn.setAttribute("aria-selected", App.state.activeCategory === category ? "true" : "false");
      if (App.state.activeCategory === category) {
        btn.classList.add("active");
        activeBtn = btn;
      }

      const ring = document.createElement("span");
      ring.className = "cat-thumb-ring";
      const thumbSrc = getCategoryThumbnail(category);
      const img = document.createElement("img");
      img.className = "cat-thumb-img";
      img.src = thumbSrc;
      img.alt = "";
      img.width = 64;
      img.height = 64;
      img.loading = "lazy";
      img.decoding = "async";
      ring.appendChild(App.utils.wrapWithWebpPicture(img, thumbSrc));

      const label = document.createElement("span");
      label.className = "cat-label";
      label.textContent = App.language.tCategory(category);

      btn.appendChild(ring);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        if (App.state.searchQuery.trim().length > 0) {
          return;
        }
        if (App.state.activeCategory === category) return;
        App.state.activeCategory = category;
        renderCategoryTabs(true);
        App.search.renderSearchResults();
        App.nav.syncMenuBrowseHistory("category");
      });
      frag.appendChild(btn);
    });

    container.replaceChildren(frag);

    if (scrollActive && activeBtn) {
      activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  App.filters = {
    getOrderedCategories,
    getCategoryThumbnail,
    getFilteredMenuItems,
    renderCategoryTabs
  };
})(window.RestaurantApp = window.RestaurantApp || {});
