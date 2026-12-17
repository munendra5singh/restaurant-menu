/* ==========================================================================
   COUPONS & OFFERS MODULE
   ========================================================================== */

((App) => {
  function getActiveOffers() {
    const billingCfg = App.config.billing || {};
    if (billingCfg.enableDiscount === false) return [];
    return (App.config.coupons || []).filter((c) => c && c.active !== false);
  }

  function evaluateCoupon(codeRaw, subtotal) {
    const billing = App.config.billing || {};
    if (!billing.enableDiscount) {
      return { valid: false, reason: "Discounts are currently disabled." };
    }
    const code = String(codeRaw || "").trim().toUpperCase();
    if (!code) {
      return { valid: false, reason: "Please enter a coupon code." };
    }
    const coupon = (App.config.coupons || []).find(
      (c) => String(c.code || "").toUpperCase() === code && c.active !== false
    );
    if (!coupon) {
      return { valid: false, reason: `Coupon "${code}" is invalid or inactive.` };
    }
    if (typeof coupon.minOrder === "number" && subtotal < coupon.minOrder) {
      return {
        valid: false,
        reason: `Minimum order of ${App.billing.formatPrice(coupon.minOrder)} required for ${coupon.code}.`
      };
    }
    return { valid: true, coupon };
  }

  App.coupons = {
    getActiveOffers,
    evaluateCoupon
  };
})(window.RestaurantApp = window.RestaurantApp || {});
