define('lib/money', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatRupees = formatRupees;
function formatRupees(paise, locale = 'en') {
    const rupees = Math.round(paise / 100);
    const localeTag = locale === 'mr' ? 'mr-IN' : locale === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.NumberFormat(localeTag, {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(rupees);
}
});
