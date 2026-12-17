/* ==========================================================================
   CENTRAL MENU DATA FILE
   Edit this file to add, edit, or remove food items, prices, images,
   categories, availability, sizes, add-ons, special tags, or Today's Special.
   ========================================================================== */

window.MENU_CATEGORIES = [
  {
    name: "Starters",
    nameHi: "स्टार्टर्स",
    thumbnail: "assets/paneer-tikka.jpg",
    searchSynonyms: "starter starters appetizer kabab kebab grill starter",
    complements: ["Indian Breads", "Beverages", "Main Course", "Chinese Food"]
  },
  {
    name: "Soups",
    nameHi: "सूप",
    thumbnail: "assets/tomato-soup.jpg",
    searchSynonyms: "soup soups broth hot soup",
    complements: ["Starters", "Chinese Food", "Snacks", "Main Course"]
  },
  {
    name: "Main Course",
    nameHi: "मुख्य भोजन (मेन कोर्स)",
    thumbnail: "assets/butter-chicken.jpg",
    searchSynonyms: "main course curry gravy sabzi sabji dinner lunch",
    complements: ["Indian Breads", "Rice and Biryani", "Beverages", "Desserts"]
  },
  {
    name: "Indian Breads",
    nameHi: "भारतीय रोटियाँ / नान",
    thumbnail: "assets/garlic-naan.jpg",
    searchSynonyms: "roti naan bread breads tandoori paratha kulcha chapati",
    complements: ["Main Course", "Rice and Biryani", "Starters", "Beverages"]
  },
  {
    name: "Rice and Biryani",
    nameHi: "चावल और बिरयानी",
    thumbnail: "assets/veg-biryani.jpg",
    searchSynonyms: "rice biryani biriyani pulao chawal dum",
    complements: ["Starters", "Main Course", "Beverages", "Desserts"]
  },
  {
    name: "Chinese Food",
    nameHi: "चाइनीज़ व्यंजन",
    thumbnail: "assets/hakka-noodles.jpg",
    searchSynonyms: "chinese chinees indo chinese hakka noodles manchurian wok",
    complements: ["Soups", "Starters", "Beverages", "Snacks"]
  },
  {
    name: "Snacks",
    nameHi: "स्नैक्स",
    thumbnail: "assets/paneer-pizza.jpg",
    searchSynonyms: "snack snacks pizza samosa fries chaat crispy",
    complements: ["Beverages", "Chinese Food", "Starters", "Desserts"]
  },
  {
    name: "Beverages",
    nameHi: "पेय पदार्थ",
    thumbnail: "assets/mango-lassi.jpg",
    searchSynonyms: "drink drinks beverage beverages cold lassi shake tea coffee masala soda",
    complements: ["Snacks", "Starters", "Desserts", "Rice and Biryani"]
  },
  {
    name: "Desserts",
    nameHi: "मिठाइयाँ",
    thumbnail: "assets/gulab-jamun.jpg",
    searchSynonyms: "dessert desserts sweet sweets mithai gulab jamun kulfi ice cream",
    complements: ["Beverages", "Main Course", "Rice and Biryani", "Starters"]
  },
  {
    name: "Special Combos",
    nameHi: "स्पेशल कॉम्बो",
    thumbnail: "assets/veg-thali-combo.jpg",
    searchSynonyms: "combo combos thali platter meal box set",
    complements: ["Beverages", "Desserts", "Starters", "Indian Breads"]
  }
];

window.RECOMMENDATION_KEYWORDS = [
  "paneer", "chicken", "tikka", "biryani", "naan", "roti",
  "soup", "noodles", "manchurian", "roll", "masala", "kebab", "dal", "rice"
];

/*
  Dish Object Reference:
  - id: Unique number (e.g., 1, 2, 27)
  - name / nameHi: Dish name in English and Hindi
  - category: Category name matching MENU_CATEGORIES (or any custom category)
  - description / descriptionHi: Short description in English and Hindi
  - price: Base price in INR
  - image: Path to dish photo inside assets/
  - veg: true for Veg, false for Non-Veg
  - available: true if in stock, false to show "Sold Out"
  - badge: Optional tag ("bestseller" or "recommended")
  - todaysSpecial: Optional boolean (true highlights the dish in Today's Special banner)
  - sizes: Optional array of { id, name, nameHi, price }
  - addons: Optional array of { id, name, nameHi, price }
*/
window.MENU_ITEMS = [
  {
    id: 1,
    name: "Paneer Tikka",
    nameHi: "पनीर टिक्का",
    category: "Starters",
    description: "Char-grilled cottage cheese cubes marinated in yogurt and aromatic tandoori spices, served with mint chutney.",
    descriptionHi: "दही और तंदूरी मसालों में मैरिनेट किए हुए ग्रिल्ड पनीर के टुकड़े, पुदीने की चटनी के साथ।",
    price: 150,
    image: "assets/paneer-tikka.jpg",
    veg: true,
    available: true,
    badge: "bestseller",
    todaysSpecial: false,
    addons: [
      { id: "mint-chutney", name: "Extra Mint Chutney", nameHi: "अतिरिक्त पुदीना चटनी", price: 15 },
      { id: "cheese-dip", name: "Cheesy Dip", nameHi: "चीज़ी डिप", price: 30 }
    ]
  },
  {
    id: 2,
    name: "Crispy Veg Spring Rolls",
    nameHi: "क्रिस्पी वेज स्प्रिंग रोल",
    category: "Starters",
    description: "Golden fried crunchy rolls stuffed with seasoned julienned vegetables and served with sweet chili dip.",
    descriptionHi: "सब्जियों से भरे कुरकुरे सुनहरे रोल, स्वीट चिली डिप के साथ।",
    price: 130,
    image: "assets/veg-spring-rolls.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 3,
    name: "Tandoori Chicken Tikka",
    nameHi: "तंदूरी चिकन टिक्का",
    category: "Starters",
    description: "Tender boneless chicken skewers roasted in a clay tandoor with lemon and pickled onions.",
    descriptionHi: "नींबू और प्याज के साथ तंदूर में भुने बोनलेस चिकन के टुकड़े।",
    price: 220,
    image: "assets/chicken-tikka.jpg",
    veg: false,
    available: true,
    todaysSpecial: false
  },
  {
    id: 4,
    name: "Veg Hot & Sour Soup",
    nameHi: "वेज हॉट एंड सॉर सूप",
    category: "Soups",
    description: "Warm Indo-Chinese broth loaded with crisp garden vegetables, tofu, soy, and cracked pepper.",
    descriptionHi: "ताजी सब्जियों, टोफू और काली मिर्च से बना गरमागरम इंडो-चाइनीज सूप।",
    price: 110,
    image: "assets/hot-sour-soup.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 5,
    name: "Cream of Tomato Soup",
    nameHi: "क्रीम ऑफ टोमैटो सूप",
    category: "Soups",
    description: "Velvety slow-roasted tomato soup finished with fresh cream and crunchy herb croutons.",
    descriptionHi: "ताजी क्रीम और क्रुटॉन्स के साथ मखमली टमाटर सूप।",
    price: 100,
    image: "assets/tomato-soup.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 6,
    name: "Paneer Butter Masala",
    nameHi: "पनीर बटर मसाला",
    category: "Main Course",
    description: "Soft paneer cubes simmered in a rich, creamy tomato and cashew makhani gravy.",
    descriptionHi: "मखमली टमाटर और काजू की मक्खनी ग्रेवी में पके नरम पनीर के टुकड़े।",
    price: 240,
    image: "assets/paneer-butter-masala.jpg",
    veg: true,
    available: true,
    badge: "bestseller",
    todaysSpecial: false
  },
  {
    id: 7,
    name: "Yellow Dal Tadka",
    nameHi: "येलो दाल तड़का",
    category: "Main Course",
    description: "Slow-cooked yellow lentils tempered with desi ghee, roasted cumin, garlic, and red chilies.",
    descriptionHi: "देसी घी, जीरा, लहसुन और लाल मिर्च के तड़के वाली स्वादिष्ट पीली दाल।",
    price: 160,
    image: "assets/dal-tadka.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 8,
    name: "Classic Butter Chicken",
    nameHi: "क्लासिक बटर चिकन",
    category: "Main Course",
    description: "Char-grilled chicken tikka folded into a silky spiced butter-tomato sauce.",
    descriptionHi: "मक्खन और टमाटर की रिच ग्रेवी में बना तंदूरी बटर चिकन।",
    price: 280,
    image: "assets/butter-chicken.jpg",
    veg: false,
    available: true,
    badge: "bestseller",
    todaysSpecial: false
  },
  {
    id: 9,
    name: "Butter Naan",
    nameHi: "बटर नान",
    category: "Indian Breads",
    description: "Soft tandoor-baked leavened flatbread brushed generously with melted butter.",
    descriptionHi: "तंदूर में सेकी हुई नरम नान मक्खन के साथ।",
    price: 30,
    image: "assets/butter-naan.jpg",
    veg: true,
    available: true,
    todaysSpecial: false,
    sizes: [
      { id: "normal", name: "Normal", nameHi: "साधारण", price: 30 }
    ],
    addons: [
      { id: "extra-butter", name: "Extra Butter", nameHi: "अतिरिक्त मक्खन", price: 10 },
      { id: "extra-cheese", name: "Extra Cheese", nameHi: "अतिरिक्त चीज़", price: 25 }
    ]
  },
  {
    id: 10,
    name: "Garlic Naan",
    nameHi: "गार्लिक नान",
    category: "Indian Breads",
    description: "Fluffy tandoori naan topped with roasted minced garlic, butter, and fresh coriander.",
    descriptionHi: "भुने लहसुन, मक्खन और हरे धनिया से सजी फूली हुई नान।",
    price: 45,
    image: "assets/garlic-naan.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 11,
    name: "Tandoori Roti",
    nameHi: "तंदूरी रोटी",
    category: "Indian Breads",
    description: "Wholesome whole-wheat flatbread baked crisp inside a traditional clay oven.",
    descriptionHi: "पारंपरिक मिट्टी के तंदूर में सेकी गेहूं की कुरकुरी रोटी।",
    price: 20,
    image: "assets/tandoori-roti.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 12,
    name: "Hyderabadi Veg Dum Biryani",
    nameHi: "हैदराबादी वेज दम बिरयानी",
    category: "Rice and Biryani",
    description: "Fragrant long-grain basmati rice slow-cooked with saffron, garden vegetables, and cool raita.",
    descriptionHi: "केसर, सब्जियों और रायते के साथ धीमी आंच पर पकी खुशबूदार बासमती बिरयानी।",
    price: 220,
    image: "assets/veg-biryani.jpg",
    veg: true,
    available: true,
    badge: "recommended",
    todaysSpecial: true,
    sizes: [
      { id: "regular", name: "Regular (Serves 1)", nameHi: "रेगुलर (1 व्यक्ति)", price: 220 },
      { id: "family", name: "Family Pack (Serves 2–3)", nameHi: "फैमिली पैक (2–3 व्यक्ति)", price: 380 }
    ],
    addons: [
      { id: "extra-raita", name: "Extra Boondi Raita", nameHi: "अतिरिक्त बूंदी रायता", price: 25 },
      { id: "mirchi-salan", name: "Extra Mirchi Salan", nameHi: "अतिरिक्त मिर्ची सालन", price: 30 }
    ]
  },
  {
    id: 13,
    name: "Jeera Rice",
    nameHi: "जीरा राइस",
    category: "Rice and Biryani",
    description: "Fluffy steamed basmati rice tempered with aromatic roasted cumin seeds and fresh coriander.",
    descriptionHi: "भुने जीरे और हरे धनिया के तड़के वाला खिला-खिला बासमती चावल।",
    price: 130,
    image: "assets/jeera-rice.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 14,
    name: "Veg Hakka Noodles",
    nameHi: "वेज हक्का नूडल्स",
    category: "Chinese Food",
    description: "Wok-tossed noodles with crunchy cabbage, bell peppers, carrots, and savory soy-garlic sauce.",
    descriptionHi: "ताजी सब्जियों और सोया-गार्लिक सॉस के साथ टॉस किए हुए हक्का नूडल्स।",
    price: 160,
    image: "assets/hakka-noodles.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 15,
    name: "Veg Manchurian Dry",
    nameHi: "वेज मंचूरियन ड्राई",
    category: "Chinese Food",
    description: "Crispy mixed-vegetable dumplings tossed in a tangy ginger-garlic and spring onion glaze.",
    descriptionHi: "अदरक-लहसुन और हरी प्याज की चटपटी सॉस में क्रिस्पी वेज मंचूरियन।",
    price: 170,
    image: "assets/veg-manchurian.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 16,
    name: "Tandoori Paneer Pizza",
    nameHi: "तंदूरी पनीर पिज़्ज़ा",
    category: "Snacks",
    description: "Stone-baked pizza topped with smoky tandoori paneer, mozzarella cheese, onions, and capsicum.",
    descriptionHi: "तंदूरी पनीर, मोज़रेला चीज़, प्याज और शिमला मिर्च से सजा क्रिस्पी पिज़्ज़ा।",
    price: 149,
    image: "assets/paneer-pizza.jpg",
    veg: true,
    available: true,
    badge: "bestseller",
    todaysSpecial: false,
    sizes: [
      { id: "small", name: "Small", nameHi: "स्मॉल", price: 149 },
      { id: "medium", name: "Medium", nameHi: "मीडियम", price: 249 },
      { id: "large", name: "Large", nameHi: "लार्ज", price: 349 }
    ],
    addons: [
      { id: "extra-cheese", name: "Extra Cheese", nameHi: "अतिरिक्त चीज़", price: 30 },
      { id: "extra-paneer", name: "Extra Paneer", nameHi: "अतिरिक्त पनीर", price: 40 },
      { id: "extra-onion", name: "Extra Onion", nameHi: "अतिरिक्त प्याज", price: 10 }
    ]
  },
  {
    id: 17,
    name: "Masala French Fries",
    nameHi: "मसाला फ्रेंच फ्राइज़",
    category: "Snacks",
    description: "Golden crispy potato fries dusted with tangy house-blend chaat masala.",
    descriptionHi: "चटपटे चाट मसाले के साथ सुनहरे कुरकुरे फ्रेंच फ्राइज़।",
    price: 90,
    image: "assets/masala-fries.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 18,
    name: "Punjabi Samosa Duo",
    nameHi: "पंजाबी समोसा (2 पीस)",
    category: "Snacks",
    description: "Two flaky pastry triangles stuffed with spiced potatoes and green peas, served with chutneys.",
    descriptionHi: "मसालेदार आलू और मटर से भरे दो खस्ता समोसे चटनी के साथ।",
    price: 60,
    image: "assets/punjabi-samosa.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 19,
    name: "Cutting Masala Chai",
    nameHi: "कटिंग मसाला चाय",
    category: "Beverages",
    description: "Freshly brewed spiced Indian tea infused with crushed cardamom and ginger.",
    descriptionHi: "इलायची और अदरक की खुशबू वाली गरमागरम मसाला चाय।",
    price: 35,
    image: "assets/masala-chai.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 20,
    name: "Fresh Lime Soda",
    nameHi: "फ्रेश लाइम सोडा",
    category: "Beverages",
    description: "Chilled sparkling lemon cooler with fresh mint leaves and a pinch of black salt.",
    descriptionHi: "पुदीना और काले नमक के साथ ठंडा नींबू सोडा।",
    price: 60,
    image: "assets/fresh-lime-soda.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 21,
    name: "Alphonso Mango Lassi",
    nameHi: "अल्फांसो मैंगो लस्सी",
    category: "Beverages",
    description: "Thick, creamy yogurt smoothie blended with sweet Alphonso mango pulp.",
    descriptionHi: "मीठे अल्फांसो आम और ताजे दही से बनी गाढ़ी लस्सी।",
    price: 90,
    image: "assets/mango-lassi.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 22,
    name: "Cold Drink",
    nameHi: "कोल्ड ड्रिंक",
    category: "Beverages",
    description: "Refreshing carbonated soft drink served chilled over ice with a lemon wedge.",
    descriptionHi: "बर्फ और नींबू के साथ ठंडा सॉफ्ट ड्रिंक।",
    price: 40,
    image: "assets/cold-drink.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 23,
    name: "Warm Gulab Jamun (2 Pcs)",
    nameHi: "गरमागरम गुलाब जामुन (2 पीस)",
    category: "Desserts",
    description: "Soft melt-in-the-mouth milk dumplings soaked in warm cardamom-rose sugar syrup.",
    descriptionHi: "इलायची और गुलाब की चाशनी में डूबे नरम गुलाब जामुन।",
    price: 80,
    image: "assets/gulab-jamun.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  },
  {
    id: 24,
    name: "Royal Matka Kulfi",
    nameHi: "रॉयल मटका कुल्फी",
    category: "Desserts",
    description: "Traditional slow-reduced pistachio & saffron kulfi served in an earthen clay pot.",
    descriptionHi: "पिस्ता और केसर से बनी पारंपरिक मटका कुल्फी।",
    price: 95,
    image: "assets/seasonal-kulfi.jpg",
    veg: true,
    available: false,
    todaysSpecial: false
  },
  {
    id: 25,
    name: "Executive Veg Thali Combo",
    nameHi: "एग्जीक्यूटिव वेज थाली कॉम्बो",
    category: "Special Combos",
    description: "Paneer Butter Masala, Yellow Dal Tadka, 2 Butter Naans, Jeera Rice, Salad & Gulab Jamun.",
    descriptionHi: "पनीर बटर मसाला, दाल तड़का, 2 बटर नान, जीरा राइस, सलाद और गुलाब जामुन।",
    price: 260,
    image: "assets/veg-thali-combo.jpg",
    veg: true,
    available: true,
    badge: "recommended",
    todaysSpecial: false
  },
  {
    id: 26,
    name: "Indo-Chinese Feast Combo",
    nameHi: "इंडो-चाइनीज़ फीस्ट कॉम्बो",
    category: "Special Combos",
    description: "Veg Hakka Noodles, Veg Manchurian Dry, and Crispy Spring Rolls with Chili Dip.",
    descriptionHi: "वेज हक्का नूडल्स, वेज मंचूरियन ड्राई और क्रिस्पी स्प्रिंग रोल।",
    price: 250,
    image: "assets/chinese-feast-combo.jpg",
    veg: true,
    available: true,
    todaysSpecial: false
  }
];
