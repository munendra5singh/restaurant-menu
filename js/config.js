/* ==========================================================================
   CENTRAL RESTAURANT CONFIGURATION
   Edit this file to update restaurant identity, contact info, hours,
   billing/GST rules, coupons, payment options, and admin settings.
   ========================================================================== */

window.RESTAURANT_CONFIG = {
  // Basic Restaurant Identity
  restaurantName: "Spice Garden Kitchen",
  tagline: "Authentic Indian & Indo-Chinese Flavors, Served Fresh.",
  logo: "assets/logo.png",

  // Contact & Location (Include country code without '+' for WhatsApp, e.g. "919027523282")
  phoneNumber: "+919027523282",
  whatsappNumber: "919027523282",
  upiId: "spicegarden@upi",
  address: "L no.2, Jakhan, Rajpur road, Dehradun 248001",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=L+No+2%2C+Jakhan%2C+Rajpur+Road%2C+Dehradun+248001",

  // Operating Hours & Ordering Status (24-hour HH:MM format)
  openingTime: "10:00",
  closingTime: "23:00",
  restaurantStatus: {
    enabled: true,
    manualOrderingEnabled: true,
    openingTime: "10:00",
    closingTime: "23:00"
  },

  // Currency Settings
  currency: "INR",
  currencySymbol: "₹",

  // QR & Table Settings
  websiteBaseUrl: "https://munendra5singh.github.io/restaurant-menu/",
  totalTables: 20,
  defaultOrderType: "DINE_IN",
  adminPassword: "admin123", // Configurable in one place (basic client-side access barrier only)

  // Payment Methods
  enableUPIPayment: true,
  enableCashPayment: true,

  // Billing & Tax Settings (GST & Service Charge disabled by default)
  billing: {
    enableGST: false,
    gstPercentage: 5,
    enableServiceCharge: false,
    serviceChargePercentage: 0,
    enableDiscount: true,
    parcelCharge: 0
  },

  // Offline Browser-Side Coupons (Not secure against tampering; verified by staff)
  coupons: [
    { code: "WELCOME10", type: "percentage", value: 10, minOrder: 0, active: true },
    { code: "FLAT50", type: "fixed", value: 50, minOrder: 200, active: true },
    { code: "FIRSTORDER", type: "percentage", value: 15, minOrder: 150, active: true }
  ],

  // Footer Social & Verified Review Links (leave blank to hide unverified channels)
  socialLinks: [
    { key: "instagram", label: "Instagram", url: "" },
    { key: "facebook", label: "Facebook", url: "" },
    { key: "google", label: "Google Reviews", url: "https://www.google.com/maps/search/?api=1&query=L+No+2%2C+Jakhan%2C+Rajpur+Road%2C+Dehradun+248001" }
  ]
};
