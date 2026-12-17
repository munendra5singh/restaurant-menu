/* ==========================================================================
   BILLING, GST, SERVICE CHARGE & PRICE FORMATTING MODULE
   ========================================================================== */

((App) => {
  function formatPrice(amount) {
    const num = App.utils.round2(amount || 0);
    const formatted = Number.isInteger(num) ? String(num) : num.toFixed(2);
    return `${App.config.currencySymbol}${formatted}`;
  }

  function getCartLineItems() {
    const lineItems = [];
    let totalItems = 0;
    let subtotal = 0;

    App.state.cart.forEach((entry) => {
      const dish = App.menu.getMenuById(entry.dishId);
      if (!dish || entry.qty <= 0) return;
      const fresh = App.cart.createCartEntryFromSelection(
        dish,
        entry.sizeId,
        entry.addonIds,
        entry.qty,
        entry.note || ""
      );
      const lineTotal = App.utils.round2(fresh.unitPrice * entry.qty);
      totalItems += entry.qty;
      subtotal = App.utils.round2(subtotal + lineTotal);
      lineItems.push({
        lineKey: entry.lineKey,
        dish,
        sizeId: fresh.sizeId,
        sizeName: fresh.sizeName,
        addons: fresh.addons,
        note: fresh.note,
        unitPrice: fresh.unitPrice,
        qty: entry.qty,
        lineTotal,
        available: dish.available
      });
    });

    return { totalItems, subtotal, lineItems };
  }

  function calculateOrderBill() {
    const { round2 } = App.utils;
    const { totalItems, subtotal, lineItems } = getCartLineItems();
    const billing = App.config.billing || {};

    const parcelCharge = App.state.orderType === "PARCEL" && Number(billing.parcelCharge) > 0
      ? round2(Number(billing.parcelCharge))
      : 0;

    let discount = 0;
    let couponCode = "";
    if (billing.enableDiscount && App.state.appliedCoupon && subtotal > 0) {
      const check = App.coupons.evaluateCoupon(App.state.appliedCoupon.code, subtotal);
      if (check.valid) {
        const c = check.coupon;
        couponCode = c.code.toUpperCase();
        discount = c.type === "percentage"
          ? round2((subtotal * c.value) / 100)
          : round2(c.value);
        discount = Math.min(discount, subtotal);
      } else {
        App.state.appliedCoupon = null;
      }
    }

    const taxableBase = Math.max(0, round2(subtotal - discount + parcelCharge));
    const gstPct = billing.enableGST ? Math.max(0, Number(billing.gstPercentage) || 0) : 0;
    const scPct = billing.enableServiceCharge ? Math.max(0, Number(billing.serviceChargePercentage) || 0) : 0;

    const gstAmount = gstPct > 0 ? round2((taxableBase * gstPct) / 100) : 0;
    const serviceCharge = scPct > 0 ? round2((taxableBase * scPct) / 100) : 0;
    const grandTotal = Math.max(0, round2(taxableBase + gstAmount + serviceCharge));

    return {
      totalItems,
      lineItems,
      subtotal,
      parcelCharge,
      discount,
      couponCode,
      gstPct,
      gstAmount,
      scPct,
      serviceCharge,
      grandTotal
    };
  }

  App.billing = {
    formatPrice,
    getCartLineItems,
    calculateOrderBill
  };
})(window.RestaurantApp = window.RestaurantApp || {});
