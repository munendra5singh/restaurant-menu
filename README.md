# QR-Based Restaurant Digital Menu & Table Ordering System

A complete, **100% FREE**, mobile-first QR restaurant website built with **HTML5, CSS3, and Vanilla JavaScript**.

Designed to run directly in any browser or on free static hosting platforms (**GitHub Pages**, **Netlify**, **Cloudflare Pages**) without any backend server, database, paid API, or build tools.

---

## Project Folder Structure

```text
restaurant-menu-main/
├── index.html                   # Page layout, sections, modals & script loader
├── README.md                    # Complete beginner-friendly guide & setup docs
├── css/
│   └── style.css                # Responsive styling & print styles
├── assets/
│   ├── logo.png / logo.webp     # Restaurant logo
│   └── *.jpg / *.webp           # Hero & dish photos
└── js/
    ├── config.js                # Central restaurant settings (name, phone, WhatsApp, GST, hours, coupons)
    ├── menu-data.js             # Central menu catalog (categories, dishes, prices, images, add-ons)
    ├── app.js                   # Main coordinator (startup, back navigation, event bindings)
    └── modules/
        ├── language.js          # English & Hindi translations and language switcher
        ├── settings.js          # Settings loader/saver, open/closed hours, table detection, header/footer
        ├── coupons.js           # Coupon & promo offer validation
        ├── billing.js           # Price formatting, subtotal, discount, GST & service charge calculations
        ├── cart.js              # Session & table-scoped cart storage, quantities & cart drawer
        ├── filters.js           # Category tabs & Veg / Non-Veg dietary filtering
        ├── menu.js              # Today's Special banner, Popular Dishes & Complete Menu rendering
        ├── customization.js     # Dish details sheet, sizes, add-ons & "You May Also Like"
        ├── search.js            # Smart fuzzy search, results view & mobile search auto-scroll
        ├── whatsapp.js          # Customer name modal & WhatsApp order message generator
        ├── feedback.js          # Customer reviews list & feedback submission form
        ├── qr-code.js           # Offline QR code generator, printable cards & ZIP download
        └── admin.js             # Password-protected Settings modal & Restaurant Info editor
```

---

## Purpose of Every Important File

| File | Purpose |
| --- | --- |
| `index.html` | Holds the HTML structure for the banner, hero, search, menu, hospitality/feedback section, modals, and script tags. |
| `css/style.css` | Controls all colors, typography, mobile/desktop responsive layouts, cards, and modal drawers. |
| `js/config.js` | **Edit here** for restaurant name, tagline, logo, address, phone, WhatsApp number, UPI ID, currency, GST/service charge, coupons, and operating hours. |
| `js/menu-data.js` | **Edit here** to add, edit, or remove dishes, prices, images, categories, sizes, add-ons, availability, tags, and Today's Special. |
| `js/app.js` | Connects all feature modules together, manages history/back navigation, and initializes the page on load. |
| `js/modules/*.js` | Independent feature modules so you can update one feature (e.g., billing, search, WhatsApp message, QR codes) without touching unrelated code. |

---

## How to Run the Project

1. **Quickest way (no tools needed):** Double-click `index.html` to open it directly in Chrome, Edge, or Firefox.
2. **With a local server (recommended for testing table URLs like `?table=1`):**
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000/?table=1` in your browser.
3. No `npm install`, database, or backend server is required.

---

## Easy Content Management Guide (For Beginners)

### 1. How to Add a New Food Item
Open `js/menu-data.js`, scroll to the `window.MENU_ITEMS` list, and copy an existing dish block `{ ... }` at the end of the array (don't forget the comma `,` after the previous item). Give it a unique `id`:

```javascript
{
  id: 27,
  name: "Masala Dosa",
  nameHi: "मसाला डोसा",
  category: "Snacks",
  description: "Crispy rice crepe stuffed with spiced potato masala, served with sambar and chutney.",
  descriptionHi: "आलू मसाला, सांभर और चटनी के साथ कुरकुरा मसाला डोसा।",
  price: 120,
  image: "assets/masala-dosa.jpg",
  veg: true,
  available: true,
  badge: "bestseller",       // Optional: "bestseller" or "recommended" (or remove this line)
  todaysSpecial: false       // Optional: set true to feature in Today's Special banner
}
```

### 2. How to Remove a Food Item
Open `js/menu-data.js`, find the dish object inside `window.MENU_ITEMS` (from `{` to `}`), and delete that entire object block. Make sure there are no broken commas left behind.
- **Tip:** If a dish is only temporarily out of stock, set `available: false` instead of deleting it—it will stay visible marked **Sold Out**.

### 3. How to Change Prices
Open `js/menu-data.js`, locate the dish inside `window.MENU_ITEMS`:
- For standard dishes: update `price: 150` to your new price.
- For dishes with `sizes` (like Pizza or Biryani): update the `price` inside each item in `sizes: [ ... ]` and the base `price`.
- For add-ons: update the `price` inside `addons: [ ... ]`.

### 4. How to Change Food Images
1. Put your new image inside the `assets/` folder (e.g., `assets/my-dish.jpg`).
2. Open `js/menu-data.js`, find the dish, and update `image: "assets/my-dish.jpg"`.
   *(If you also generate a `.webp` file with the same base name, e.g., `assets/my-dish.webp`, the site automatically serves `.webp` with `.jpg` fallback.)*

### 5. How to Add or Remove Categories
- **Add a category:**
  1. Add a category object to `window.MENU_CATEGORIES` in `js/menu-data.js`:
     ```javascript
     {
       name: "South Indian",
       nameHi: "साउथ इंडियन",
       thumbnail: "assets/masala-dosa.jpg",
       searchSynonyms: "dosa idli vada uttapam south indian",
       complements: ["Beverages", "Desserts"]
     }
     ```
  2. Set `category: "South Indian"` on one or more dishes in `window.MENU_ITEMS`.
- **Remove a category:**
  Remove or reassign all dishes using that `category` in `window.MENU_ITEMS` (and optionally remove its entry from `window.MENU_CATEGORIES`). Empty categories are automatically hidden.

### 6. How to Update Restaurant Settings
Open `js/config.js` and edit `window.RESTAURANT_CONFIG`:
- **Identity:** `restaurantName`, `tagline`, `logo`
- **Contact:** `phoneNumber`, `whatsappNumber` (country code without `+`, e.g., `"919027523282"`), `upiId`, `address`, `googleMapsUrl`
- **Operating Hours:** `openingTime`, `closingTime` (24-hour `HH:MM`), and `restaurantStatus.enabled` / `restaurantStatus.manualOrderingEnabled`
- **Currency & Tables:** `currency`, `currencySymbol`, `totalTables`, `websiteBaseUrl`, `adminPassword`
- **GST, Service Charge & Parcel Fee:** edit `billing`:
  - `enableGST`: `true` / `false`, `gstPercentage`: `5`
  - `enableServiceCharge`: `true` / `false`, `serviceChargePercentage`: `0`
  - `enableDiscount`: `true` / `false`, `parcelCharge`: `0`
- **Coupons & Offers:** edit the `coupons` array (`code`, `type: "percentage" | "fixed"`, `value`, `minOrder`, `active`).

---

## How to Manage Individual Features

- **Menu Display, Popular Dishes & Today's Special:** `js/modules/menu.js` (reads `todaysSpecial` / `badge` from `js/menu-data.js`).
- **Search & Mobile Auto-Scroll:** `js/modules/search.js` (fuzzy English/Hindi search; scrolls `.search-box` below `#table-banner` on mobile only for non-empty queries, and never scrolls when cleared).
- **Cart & Quantities:** `js/modules/cart.js` (session + table-scoped storage in `localStorage`).
- **Customization & Recommendations:** `js/modules/customization.js` (sizes, add-ons, notes, related dishes).
- **GST, Discounts & Totals:** `js/modules/billing.js` and `js/modules/coupons.js`.
- **WhatsApp Order Message:** `js/modules/whatsapp.js` (`buildWhatsAppOrderMessage` formats the order text).
- **Language (EN / हिंदी):** `js/modules/language.js` (`TRANSLATIONS` dictionary).
- **Customer Reviews:** `js/modules/feedback.js`.
- **Table QR Generator & ZIP Export:** `js/modules/qr-code.js` (100% offline).
- **Admin Settings Modal:** `js/modules/admin.js` (click **⚙ Settings** in the footer, default password `admin123` configured in `js/config.js`).

---

## Free GitHub Pages Deployment

1. Create a free account at [github.com](https://github.com) and create a **Public** repository.
2. Upload `index.html`, `README.md`, `css/`, `js/` (including `js/modules/`), and `assets/` preserving folder structure.
3. Open **Settings → Pages**, set **Source** to **Deploy from a branch** (`main`, `/ (root)`), and click **Save**.
4. Update `websiteBaseUrl` in `js/config.js` with your live URL and commit.
5. Open your live site, click **⚙ Settings** in the footer, unlock with your password, generate QR codes for all tables, and download `table-qr-codes.zip`.

---

## Important Limitations (Static Website)

- **Pay at Counter Only**: There is no online payment gateway, automatic UPI verification, or payment processing. Customers pay at the counter (Cash or UPI) after dining.
- **Manual WhatsApp Send**: Orders open pre-filled in WhatsApp; the customer must tap **Send** inside WhatsApp for the restaurant to receive the order.
- **Browser-Local Storage**: Changes saved through the in-page **⚙ Settings** modal, **Customer Feedback**, and **Carts** are stored in that browser's `localStorage`/`sessionStorage` only. To publish permanent changes for all customers, update `js/config.js` or `js/menu-data.js` and redeploy.
- **Client-Side Admin Lock**: Password protection on the **⚙ Settings** modal is a convenience barrier only, not server-side authentication.
