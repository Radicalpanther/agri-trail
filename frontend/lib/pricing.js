define('lib/pricing', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateBookingPrice = calculateBookingPrice;
function calculateBookingPrice(input) {
    const guests = Math.max(1, Math.floor(input.guests || 1));
    const visitType = input.visitType === 'day' ? 'day' : 'overnight';
    const nights = visitType === 'day' ? 1 : Math.max(1, Math.floor(input.nights || 1));
    const ratePerGuestPaise = Math.max(0, Math.floor(input.ratePerGuestPaise || 0));
    let discountPct = 0;
    let packageName = 'Standard Rate';
    if (guests >= 10) {
        discountPct = 20;
        packageName = 'Group and Educational Package';
    }
    else if (guests >= 4) {
        discountPct = 10;
        packageName = 'Family Package';
    }
    const subtotalPaise = ratePerGuestPaise * guests * nights;
    const discountPaise = Math.round((subtotalPaise * discountPct) / 100);
    const discountedBasePaise = subtotalPaise - discountPaise;
    const effectiveRatePerGuestPaise = ratePerGuestPaise - Math.round((ratePerGuestPaise * discountPct) / 100);
    const addOnsTotalPaise = (input.addOns || []).reduce((acc, addOn) => {
        const qty = Math.max(1, addOn.qty || 1);
        return acc + Math.max(0, addOn.pricePaise) * qty;
    }, 0);
    const totalPaise = discountedBasePaise + addOnsTotalPaise;
    return {
        visitType,
        guests,
        nights,
        ratePerGuestPaise,
        subtotalPaise,
        discountPct,
        discountPaise,
        discountedBasePaise,
        packageName,
        effectiveRatePerGuestPaise,
        addOnsTotalPaise,
        totalPaise,
    };
}
});
