define('components/EcoScore', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EcoScore = EcoScore;
const ui = require('ui');
const lucide_ui = require('icons');
const i18n = require('translations');
const eco_1 = require('lib/eco');
function EcoScore({ guests = 2, nights = 1, visitType = 'overnight', organicPct = 85, variant = 'card', className, style, }) {
    const t = (0, i18n.useTranslations)('common.eco');
    const [showTooltip, setShowTooltip] = (0, ui.useState)(false);
    const { co2SavedKg, organicPct: effectiveOrganicPct, supportsLocalEconomy, assumptionFootnote } = (0, eco_1.calculateEcoImpact)({
        guests,
        nights,
        visitType,
        organicPct,
    });
    if (variant === 'receipt') {
        return (h("div", { className: className, style: {
                background: 'var(--mint)',
                border: '1px solid #c2d6be',
                padding: '16px 18px',
                margin: '20px 0',
                textAlign: 'left',
                ...style,
            } },
            h("div", { style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: 'var(--forest)',
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '8px',
                } },
                h(lucide_ui.Leaf, { size: 14, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                h("span", null, t('impactTitleReceipt'))),
            h("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', margin: '10px 0 12px' } },
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                    h(lucide_ui.TrendingDown, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", { style: { fontSize: '13px', color: 'var(--ink)' } }, t('co2SavedReceipt', { kg: co2SavedKg }))),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                    h(lucide_ui.Leaf, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", { style: { fontSize: '13px', color: 'var(--ink)' } }, t('organicFarmlandReceipt', { pct: effectiveOrganicPct }))),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                    h(lucide_ui.HeartHandshake, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", { style: { fontSize: '13px', color: 'var(--ink)' } },
                        h("strong", null, supportsLocalEconomy)))),
            h("p", { style: {
                    fontSize: '10.5px',
                    lineHeight: 1.5,
                    color: 'var(--muted)',
                    margin: '8px 0 0',
                    borderTop: '1px dashed #c2d6be',
                    paddingTop: '8px',
                } },
                "* ",
                assumptionFootnote)));
    }
    if (variant === 'summary') {
        return (h("div", { className: className, style: {
                background: 'var(--mint)',
                border: '1px solid #c2d6be',
                padding: '12px 14px',
                margin: '12px 0',
                ...style,
            } },
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                } },
                h("div", { style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'var(--forest)',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: '0.8px',
                    } },
                    h(lucide_ui.Leaf, { size: 13, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", null, t('summaryTitle'))),
                h("button", { type: "button", onClick: () => setShowTooltip(!showTooltip), "aria-label": "View eco impact calculation assumptions", style: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        color: 'var(--forest)',
                        fontSize: '10px',
                        fontWeight: 600,
                        padding: '2px 4px',
                    } },
                    h(lucide_ui.Info, { size: 12, strokeWidth: 1.5 }),
                    h("span", null, showTooltip ? t('hideInfo') : t('assumptions')))),
            h("div", { style: { display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', color: 'var(--ink)' } },
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                    h(lucide_ui.TrendingDown, { size: 13, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", null, t('co2SavedSummary', { kg: co2SavedKg }))),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                    h(lucide_ui.Leaf, { size: 13, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", null, t('organicSoilSummary', { pct: effectiveOrganicPct }))),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                    h(lucide_ui.HeartHandshake, { size: 13, strokeWidth: 1.5, style: { color: 'var(--leaf)' } }),
                    h("span", null,
                        h("strong", null, supportsLocalEconomy)))),
            showTooltip ? (h("p", { style: {
                    fontSize: '10px',
                    lineHeight: 1.45,
                    color: 'var(--forest)',
                    background: '#ffffff',
                    padding: '6px 8px',
                    margin: '8px 0 0',
                    border: '1px solid #c2d6be',
                } }, assumptionFootnote)) : (h("p", { style: {
                    fontSize: '9.5px',
                    lineHeight: 1.4,
                    color: 'var(--muted)',
                    margin: '6px 0 0',
                } }, t('indicativeEstimate')))));
    }
    return (h("div", { className: className, style: {
            background: '#ffffff',
            border: '1px solid var(--line)',
            padding: '16px 18px',
            margin: '20px 0',
            ...style,
        } },
        h("div", { style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--line)',
                paddingBottom: '10px',
                marginBottom: '12px',
            } },
            h("div", { style: { display: 'flex', alignItems: 'center', gap: '7px' } },
                h("div", { style: {
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: 'var(--mint)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--leaf)',
                    } },
                    h(lucide_ui.Leaf, { size: 14, strokeWidth: 1.5 })),
                h("div", null,
                    h("span", { style: {
                            display: 'block',
                            textTransform: 'uppercase',
                            fontSize: '9.5px',
                            fontWeight: 800,
                            letterSpacing: '1px',
                            color: 'var(--leaf)',
                        } }, t('sustainabilityHeader')),
                    h("strong", { style: { fontSize: '14px', color: 'var(--ink)' } }, t('footprintTitle')))),
            h("span", { style: {
                    background: 'var(--mint)',
                    color: 'var(--forest)',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: '2px',
                } }, t('organicBadge', { pct: effectiveOrganicPct }))),
        h("div", { style: { display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '12px', color: 'var(--ink)' } },
            h("div", { style: { display: 'flex', alignItems: 'flex-start', gap: '9px' } },
                h(lucide_ui.TrendingDown, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)', flexShrink: 0, marginTop: '2px' } }),
                h("div", null, t('co2SavedCard', { kg: co2SavedKg }))),
            h("div", { style: { display: 'flex', alignItems: 'flex-start', gap: '9px' } },
                h(lucide_ui.Leaf, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)', flexShrink: 0, marginTop: '2px' } }),
                h("div", null, t('organicSoilCard', { pct: effectiveOrganicPct }))),
            h("div", { style: { display: 'flex', alignItems: 'flex-start', gap: '9px' } },
                h(lucide_ui.HeartHandshake, { size: 15, strokeWidth: 1.5, style: { color: 'var(--leaf)', flexShrink: 0, marginTop: '2px' } }),
                h("div", null, t('stewardshipCard', { text: supportsLocalEconomy })))),
        h("div", { style: {
                borderTop: '1px solid var(--line)',
                marginTop: '12px',
                paddingTop: '9px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '6px',
                color: 'var(--muted)',
                fontSize: '10px',
                lineHeight: 1.45,
            } },
            h(lucide_ui.Info, { size: 12, strokeWidth: 1.5, style: { flexShrink: 0, marginTop: '2px', color: 'var(--leaf)' } }),
            h("span", null, assumptionFootnote))));
}
});
