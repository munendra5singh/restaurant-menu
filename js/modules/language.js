/* ==========================================================================
   LANGUAGE & INTERNATIONALIZATION MODULE (ENGLISH & HINDI)
   ========================================================================== */

((App) => {
  const TRANSLATIONS = {
    en: {
      heroKicker: "Curated Table Dining • DEHRADUN",
      exploreMenuBtn: "Explore Menu ↓",
      journeyStep1: "Scan Table QR",
      journeyStep2: "Curate & Customize",
      journeyStep3: "Send via WhatsApp",
      journeyStep4: "Pay at Counter",
      signaturesEyebrow: "Kitchen Curated",
      signaturesTitle: "Popular Dishes",
      signaturesSub: "Most loved plates prepared fresh from our tandoor and wok.",
      menuEyebrow: "Complete Carte",
      menuTitle: "Complete Menu",
      todaysSpecialBadge: "Today's Special",
      viewSpecialBtn: "Order Special →",
      itemNoteLabel: "Note",
      pdpNotesPlaceholder: "e.g. Less spicy, extra chutney, no onion...",
      dishesUnit: "Dishes",
      hospitalityEyebrow: "Hospitality & Visit",
      hospitalityDesc: "Dine comfortably at your table. Orders go straight to our kitchen via WhatsApp, and bills are settled effortlessly at the counter.",
      locationLabel: "Location",
      hoursLabel: "Dining Hours",
      payCounterLabel: "Payment",
      tableNoPrefix: "TABLE NO:",
      tableLabelPrefix: "Table No.",
      selectedDishesLabel: "Selected Dishes",
      browseMenuBtn: "Browse Menu",
      clientRefLabel: "Reference (WhatsApp only):",
      openNow: "Open Now",
      closedNow: "Closed",
      openShort: "Open",
      closedShort: "Closed",
      callBtn: "Call",
      directionsBtn: "Directions",
      whatsappBtn: "WhatsApp",
      searchPlaceholder: "Search dishes, cuisines...",
      filterAll: "All",
      filterVeg: "Veg",
      filterNonVeg: "Non-Veg",
      catAll: "All",
      soldOut: "Sold Out",
      customizable: "Customizable",
      badgeBestseller: "Bestseller",
      badgeRecommended: "Recommended",
      requiredLabel: "Required",
      sizeRequiredError: "Please choose a size before adding to cart.",
      sizeLabel: "Size",
      addonsLabel: "Add-ons",
      addBtn: "+ Add",
      addToCartBtn: "Add to Cart",
      removeBtn: "Remove",
      emptyMenuTitle: "No dishes match your filter",
      emptyMenuSub: "Try clearing your search or selecting another category.",
      emptySearchSub: "Try checking spelling or searching another dish name in English or Hindi.",
      showAllDishes: "Show All Dishes",
      searchResultsEyebrow: "Smart Search",
      categoryResultsEyebrow: "Selected Category",
      searchResultsTitle: "Search Results",
      clearSearchLabel: "Clear",
      clearSearchBtn: "Clear Search",
      totalLabel: "Total",
      viewCartBtn: "View Cart →",
      itemSingular: "ITEM",
      itemPlural: "ITEMS",
      cartTitle: "Your Order",
      restaurantLabel: "Restaurant",
      tableLabel: "Table",
      emptyCartTitle: "Your cart is empty",
      emptyCartSub: "Add delicious dishes from the menu to place an order.",
      totalItemsLabel: "Total Items",
      subtotalLabel: "Subtotal",
      grandTotalLabel: "Total Bill",
      specialInstrLabel: "Kitchen Instructions (Optional)",
      addMoreBtn: "+ Add More",
      placeOrderBtn: "Place Order via WhatsApp",
      clearCartBtn: "Clear Cart",
      payAtCounterTitle: "Payment at Counter",
      counterPaymentMethods: "Cash & UPI accepted.",
      counterUpiRefLabel: "Counter UPI ID:",
      whatsappManualSendNote: "WhatsApp will open with your order. Tap Send to confirm.",
      handoffTitle: "Complete Your Order in WhatsApp",
      handoffDesc: "WhatsApp has opened with your order details pre-filled. Please tap \"Send\" inside WhatsApp to deliver your order to our kitchen.",
      preparedMsgLabel: "Prepared WhatsApp Message:",
      openWhatsappAgainBtn: "Open WhatsApp Again",
      startNewOrderBtn: "Start New Order (Clear Cart)",
      keepCartBtn: "Back to Menu",
      customerModalEyebrow: "Quick Final Step",
      customerModalTitle: "Before We Place Your Order",
      detectedTableLabel: "Detected Table:",
      customerNameLabel: "Customer Name",
      customerNamePlaceholder: "Enter your full name",
      customerNameRequiredError: "Please enter your name before continuing to WhatsApp.",
      customerNameLengthError: "Customer name must be 60 characters or fewer.",
      customerWhatsappHint: "Your order opens in WhatsApp. You stay in control and tap Send to confirm.",
      continueWhatsappBtn: "Continue to WhatsApp",
      goBackBtn: "Go Back",
      popupBlockedNote: "Your browser blocked auto-opening WhatsApp. Tap \"Open WhatsApp Again\" below to send your order.",
      chooseSize: "Choose Size",
      chooseAddons: "Extra Add-ons",
      youMayAlsoLike: "You May Also Like",
      feedbackTitle: "Share Your Experience ❤️",
      fbShareHeading: "Share Your Experience ❤️",
      fbReviewsHeading: "Customer Reviews",
      fbNoReviewsYet: "No customer reviews yet. Be the first to share your experience below.",
      feedbackLocalNote: "Feedback is saved locally in this browser. Use \"Send Feedback on WhatsApp\" if you want to share it directly with the restaurant.",
      fbNameLabel: "Your Name (Optional)",
      fbNamePlaceholder: "Enter your name",
      fbFoodLabel: "Food Quality",
      fbServiceLabel: "Service Rating",
      fbOverallLabel: "Overall Experience",
      fbCommentsLabel: "Your Feedback",
      fbCommentsPlaceholder: "Write your feedback...",
      fbSubmitBtn: "Submit Feedback",
      fbThanksTitle: "Thank you for your feedback!",
      fbThanksDesc: "Your review has been saved in this browser. Tap below to optionally send it to our WhatsApp.",
      fbSendWhatsApp: "Send Feedback on WhatsApp",
      fbWriteAnother: "Write Another",
      fbRecentHeading: "Customer Reviews",
      fbValidationEmptyError: "Please write your feedback before submitting.",
      fbValidationRatingError: "Please write your feedback before submitting.",
      fbValidationLengthError: "Feedback comment must be 300 characters or fewer.",
      fbSavedToast: "Thank you! Your feedback has been saved.",
      footerContactHeading: "Contact & Quick Links",
      footerDesc: "Freshly prepared Indian & Indo-Chinese specialties ordered directly from your table.",
      footerCall: "Call Restaurant",
      footerWhatsapp: "Order / Chat on WhatsApp",
      footerMaps: "View on Google Maps",
      footerFollowHeading: "Follow Us",
      categories: {
        "Starters": "Starters",
        "Soups": "Soups",
        "Main Course": "Main Course",
        "Indian Breads": "Indian Breads",
        "Rice and Biryani": "Rice & Biryani",
        "Chinese Food": "Chinese Food",
        "Snacks": "Snacks",
        "Beverages": "Beverages",
        "Desserts": "Desserts",
        "Special Combos": "Special Combos"
      }
    },
    hi: {
      heroKicker: "विशेष टेबल डाइनिंग • देहरादून",
      exploreMenuBtn: "मेन्यू देखें ↓",
      journeyStep1: "टेबल QR स्कैन करें",
      journeyStep2: "डिश चुनें",
      journeyStep3: "व्हाट्सएप पर भेजें",
      journeyStep4: "काउंटर पर भुगतान",
      signaturesEyebrow: "शेफ की पसंद",
      signaturesTitle: "पसंदीदा व्यंजन",
      signaturesSub: "हमारे तंदूर और वोक से ताज़ा तैयार सबसे पसंदीदा व्यंजन।",
      menuEyebrow: "संपूर्ण मेन्यू",
      menuTitle: "पूरा मेन्यू",
      todaysSpecialBadge: "आज की खास पेशकश",
      viewSpecialBtn: "स्पेशल चुनें →",
      itemNoteLabel: "नोट",
      pdpNotesPlaceholder: "जैसे: कम तीखा, अतिरिक्त चटनी, बिना प्याज़...",
      dishesUnit: "व्यंजन",
      hospitalityEyebrow: "अतिथि सेवा और पता",
      hospitalityDesc: "अपनी टेबल पर आराम से आनंद लें। आपका ऑर्डर सीधे व्हाट्सएप द्वारा किचन तक जाता है, और बिल काउंटर पर चुकाया जाता है।",
      locationLabel: "पता",
      hoursLabel: "खुलने का समय",
      payCounterLabel: "भुगतान",
      tableNoPrefix: "टेबल नं:",
      tableLabelPrefix: "टेबल नं.",
      selectedDishesLabel: "चुने गए व्यंजन",
      browseMenuBtn: "मेन्यू देखें",
      clientRefLabel: "संदर्भ (केवल व्हाट्सएप):",
      openNow: "अभी खुला है",
      closedNow: "बंद है",
      openShort: "खुला है",
      closedShort: "बंद है",
      callBtn: "कॉल करें",
      directionsBtn: "रास्ता देखें",
      whatsappBtn: "व्हाट्सएप",
      searchPlaceholder: "डिश या व्यंजन खोजें...",
      filterAll: "सभी",
      filterVeg: "शाकाहारी",
      filterNonVeg: "मांसाहारी",
      catAll: "सभी",
      soldOut: "स्टॉक समाप्त",
      customizable: "कस्टमाइज़ करें",
      badgeBestseller: "बेस्टसेलर",
      badgeRecommended: "खास पसंद",
      requiredLabel: "आवश्यक",
      sizeRequiredError: "कार्ट में जोड़ने से पहले कृपया एक साइज चुनें।",
      sizeLabel: "साइज",
      addonsLabel: "ऐड-ऑन",
      addBtn: "+ जोड़ें",
      addToCartBtn: "कार्ट में जोड़ें",
      removeBtn: "हटाएं",
      emptyMenuTitle: "कोई डिश नहीं मिली",
      emptyMenuSub: "कृपया सर्च साफ़ करें या दूसरी श्रेणी चुनें।",
      emptySearchSub: "कृपया स्पेलिंग जांचें या अंग्रेजी/हिंदी में दूसरी डिश खोजें।",
      showAllDishes: "सभी डिश दिखाएं",
      searchResultsEyebrow: "स्मार्ट खोज",
      categoryResultsEyebrow: "चयनित श्रेणी",
      searchResultsTitle: "खोज के परिणाम",
      clearSearchLabel: "साफ़ करें",
      clearSearchBtn: "खोज साफ़ करें",
      totalLabel: "कुल",
      viewCartBtn: "कार्ट देखें →",
      itemSingular: "आइटम",
      itemPlural: "आइटम",
      cartTitle: "आपका ऑर्डर",
      restaurantLabel: "रेस्टोरेंट",
      tableLabel: "टेबल",
      emptyCartTitle: "आपका कार्ट खाली है",
      emptyCartSub: "ऑर्डर करने के लिए मेन्यू से स्वादिष्ट व्यंजन जोड़ें।",
      totalItemsLabel: "कुल आइटम",
      subtotalLabel: "उप-कुल",
      grandTotalLabel: "कुल बिल",
      specialInstrLabel: "किचन निर्देश (वैकल्पिक)",
      addMoreBtn: "+ और जोड़ें",
      placeOrderBtn: "व्हाट्सएप पर ऑर्डर भेजें",
      clearCartBtn: "कार्ट खाली करें",
      payAtCounterTitle: "काउंटर पर भुगतान",
      counterPaymentMethods: "कैश और UPI स्वीकार किए जाते हैं।",
      counterUpiRefLabel: "काउंटर UPI आईडी:",
      whatsappManualSendNote: "व्हाट्सएप में आपका ऑर्डर खुलेगा। भेजने के लिए Send दबाएं।",
      handoffTitle: "व्हाट्सएप में ऑर्डर पूरा करें",
      handoffDesc: "व्हाट्सएप में आपका ऑर्डर पहले से भरकर खुल गया है। किचन तक ऑर्डर पहुंचाने के लिए कृपया व्हाट्सएप में \"Send\" दबाएं।",
      preparedMsgLabel: "तैयार व्हाट्सएप संदेश:",
      openWhatsappAgainBtn: "व्हाट्सएप फिर से खोलें",
      startNewOrderBtn: "नया ऑर्डर शुरू करें (कार्ट साफ़ करें)",
      keepCartBtn: "मेन्यू पर लौटें",
      customerModalEyebrow: "अंतिम चरण",
      customerModalTitle: "ऑर्डर भेजने से पहले",
      detectedTableLabel: "पहचानी गई टेबल:",
      customerNameLabel: "ग्राहक का नाम",
      customerNamePlaceholder: "अपना पूरा नाम लिखें",
      customerNameRequiredError: "व्हाट्सएप पर आगे बढ़ने से पहले कृपया अपना नाम लिखें।",
      customerNameLengthError: "नाम अधिकतम 60 अक्षरों का हो सकता है।",
      customerWhatsappHint: "आपका ऑर्डर व्हाट्सएप में खुलेगा। पुष्टि करने के लिए Send दबाएं।",
      continueWhatsappBtn: "व्हाट्सएप पर जारी रखें",
      goBackBtn: "वापस जाएं",
      popupBlockedNote: "ब्राउज़र ने व्हाट्सएप को अपने आप खुलने से रोका। नीचे \"व्हाट्सएप फिर से खोलें\" दबाएं।",
      chooseSize: "साइज चुनें",
      chooseAddons: "अतिरिक्त ऐड-ऑन",
      youMayAlsoLike: "आपको ये भी पसंद आ सकते हैं",
      feedbackTitle: "अपना अनुभव साझा करें ❤️",
      fbShareHeading: "अपना अनुभव साझा करें ❤️",
      fbReviewsHeading: "ग्राहक समीक्षाएं",
      fbNoReviewsYet: "अभी तक कोई ग्राहक समीक्षा नहीं है। नीचे अपना अनुभव साझा करने वाले पहले व्यक्ति बनें।",
      feedbackLocalNote: "फीडबैक इस ब्राउज़र में सहेजा जाता है। सीधे रेस्टोरेंट को भेजने के लिए नीचे व्हाट्सएप बटन का उपयोग करें।",
      fbNameLabel: "आपका नाम (वैकल्पिक)",
      fbNamePlaceholder: "अपना नाम लिखें",
      fbFoodLabel: "भोजन की गुणवत्ता",
      fbServiceLabel: "सेवा रेटिंग",
      fbOverallLabel: "समग्र अनुभव",
      fbCommentsLabel: "आपका फीडबैक",
      fbCommentsPlaceholder: "अपना फीडबैक लिखें...",
      fbSubmitBtn: "फीडबैक सबमिट करें",
      fbThanksTitle: "आपके फीडबैक के लिए धन्यवाद!",
      fbThanksDesc: "आपकी समीक्षा इस ब्राउज़र में सहेजी गई है। चाहें तो इसे व्हाट्सएप पर भेजें।",
      fbSendWhatsApp: "व्हाट्सएप पर फीडबैक भेजें",
      fbWriteAnother: "एक और फीडबैक लिखें",
      fbRecentHeading: "ग्राहक समीक्षाएं",
      fbValidationEmptyError: "कृपया सबमिट करने से पहले अपना फीडबैक लिखें।",
      fbValidationRatingError: "कृपया सबमिट करने से पहले अपना फीडबैक लिखें।",
      fbValidationLengthError: "लिखित सुझाव अधिकतम 300 अक्षरों का हो सकता है।",
      fbSavedToast: "धन्यवाद! आपका फीडबैक सहेजा गया है।",
      footerContactHeading: "संपर्क और लिंक",
      footerDesc: "आपकी टेबल से सीधे ताज़ा भारतीय और इंडो-चाइनीज़ व्यंजन ऑर्डर करें।",
      footerCall: "रेस्टोरेंट को कॉल करें",
      footerWhatsapp: "व्हाट्सएप पर चैट / ऑर्डर करें",
      footerMaps: "गूगल मैप्स पर देखें",
      footerFollowHeading: "हमें फॉलो करें",
      categories: {
        "Starters": "स्टार्टर्स",
        "Soups": "सूप",
        "Main Course": "मुख्य भोजन (मेन कोर्स)",
        "Indian Breads": "भारतीय रोटियाँ / नान",
        "Rice and Biryani": "चावल और बिरयानी",
        "Chinese Food": "चाइनीज़ व्यंजन",
        "Snacks": "स्नैक्स",
        "Beverages": "पेय पदार्थ",
        "Desserts": "मिठाइयाँ",
        "Special Combos": "स्पेशल कॉम्बो"
      }
    }
  };

  function t(key) {
    const lang = App.state ? App.state.lang : "en";
    const pack = TRANSLATIONS[lang] || TRANSLATIONS.en;
    return pack[key] !== undefined ? pack[key] : (TRANSLATIONS.en[key] || key);
  }

  function tCategory(cat) {
    const lang = App.state ? App.state.lang : "en";
    const pack = TRANSLATIONS[lang] || TRANSLATIONS.en;
    if (cat === "All") return pack.catAll;
    if (lang === "hi" && Array.isArray(window.MENU_CATEGORIES)) {
      const custom = window.MENU_CATEGORIES.find((c) => c && c.name === cat);
      if (custom && custom.nameHi) return custom.nameHi;
    }
    return (pack.categories && pack.categories[cat]) || cat;
  }

  function getDishLocalizedName(dish) {
    if (App.state && App.state.lang === "hi" && dish.nameHi) return dish.nameHi;
    return dish.name;
  }

  function getDishLocalizedDesc(dish) {
    if (App.state && App.state.lang === "hi" && dish.descriptionHi) return dish.descriptionHi;
    return dish.description;
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    const searchInput = document.getElementById("menu-search");
    if (searchInput) searchInput.placeholder = t("searchPlaceholder");
    const pdpNoteInput = document.getElementById("customize-notes-input");
    if (pdpNoteInput) pdpNoteInput.placeholder = t("pdpNotesPlaceholder");
    const customerNameInput = document.getElementById("customer-name-input");
    if (customerNameInput) customerNameInput.placeholder = t("customerNamePlaceholder");
    const fbNameInput = document.getElementById("fb-name");
    if (fbNameInput) fbNameInput.placeholder = t("fbNamePlaceholder");
    const fbCommentsInput = document.getElementById("fb-comments");
    if (fbCommentsInput) fbCommentsInput.placeholder = t("fbCommentsPlaceholder");

    document.getElementById("lang-en-btn")?.classList.toggle("active", App.state.lang === "en");
    document.getElementById("lang-hi-btn")?.classList.toggle("active", App.state.lang === "hi");
  }

  function switchLanguage(nextLang) {
    if (nextLang !== "en" && nextLang !== "hi") return;
    App.state.lang = nextLang;
    App.utils.safeStorageSet(window.localStorage, App.constants.LANG_KEY, nextLang);

    applyStaticTranslations();
    App.settings.renderTableBanner();
    App.settings.renderHeaderAndFooter();
    App.menu.renderPromoBanner();
    App.menu.renderChefSignatures();
    App.filters.renderCategoryTabs();
    App.search.renderSearchResults();
    App.menu.renderMenu();
    App.feedback.renderStarGroups();
    App.feedback.renderFeedbackHistory();
    App.cart.renderFloatingCartBar();

    if (!document.getElementById("checkout-modal").classList.contains("hidden")) {
      if (!document.getElementById("view-whatsapp-handoff").classList.contains("hidden") && App.state.lastOrderSnapshot) {
        App.cart.setModalView("view-whatsapp-handoff", t("handoffTitle"), App.settings.getTableDisplayLabel());
        const refEl = document.getElementById("handoff-ref-note");
        if (refEl && App.state.lastOrderSnapshot.refCode) {
          refEl.textContent = `${t("clientRefLabel")} ${App.state.lastOrderSnapshot.refCode}`;
        }
        const handoffUpiEl = document.getElementById("handoff-counter-upi-ref");
        if (handoffUpiEl && App.config.upiId) {
          handoffUpiEl.textContent = `${t("counterUpiRefLabel")} ${App.config.upiId}`;
        }
      } else {
        App.cart.renderOrderSummaryModal();
      }
    }

    if (!document.getElementById("customize-modal").classList.contains("hidden") && App.state.customizingDishId) {
      const prevQty = App.state.customizingQty || 1;
      App.customization.openCustomizeModal(App.state.customizingDishId, { skipHistory: true });
      App.state.customizingQty = prevQty;
      App.customization.updateCustomizeModalTotal();
    }
  }

  App.language = {
    TRANSLATIONS,
    t,
    tCategory,
    getDishLocalizedName,
    getDishLocalizedDesc,
    applyStaticTranslations,
    switchLanguage
  };
})(window.RestaurantApp = window.RestaurantApp || {});
