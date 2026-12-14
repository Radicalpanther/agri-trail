define('lib/eco', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateEcoScore = exports.estimateEcoImpact = exports.KG_CO2_SAVED_PER_DAY_GUEST = exports.KG_CO2_SAVED_PER_GUEST_NIGHT = void 0;
exports.calculateEcoImpact = calculateEcoImpact;
exports.KG_CO2_SAVED_PER_GUEST_NIGHT = 14.5;
exports.KG_CO2_SAVED_PER_DAY_GUEST = 4.2;
function calculateEcoImpact({ guests, nights = 1, visitType = 'overnight', organicPct = 85, }) {
    const g = Math.max(1, Number(guests) || 1);
    const n = Math.max(1, Number(nights) || 1);
    const isDayVisit = visitType === 'day';
    const co2SavedKg = isDayVisit
        ? Math.round(g * exports.KG_CO2_SAVED_PER_DAY_GUEST * 10) / 10
        : Math.round(n * g * exports.KG_CO2_SAVED_PER_GUEST_NIGHT * 10) / 10;
    const safeOrganicPct = Math.min(100, Math.max(0, Number(organicPct) || 85));
    return {
        co2SavedKg,
        organicPct: safeOrganicPct,
        supportsLocalEconomy: '100% direct host income · zero intermediary leakage',
        assumptionFootnote: `Assumptions: estimate based on ${exports.KG_CO2_SAVED_PER_GUEST_NIGHT} kg CO2e saved per guest-night against conventional urban hotels (accounting for natural ventilation, local solar/clean energy, and farm-harvested dining). Figures are indicative estimates.`,
        baselineDescription: isDayVisit
            ? `${g} guest${g > 1 ? 's' : ''} day visit`
            : `${g} guest${g > 1 ? 's' : ''} × ${n} night${n > 1 ? 's' : ''}`,
    };
}
exports.estimateEcoImpact = calculateEcoImpact;
exports.calculateEcoScore = calculateEcoImpact;
});
