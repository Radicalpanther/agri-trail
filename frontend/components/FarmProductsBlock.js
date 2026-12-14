define('components/FarmProductsBlock', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmProductsBlock = FarmProductsBlock;
const ui = require('ui');
const link_1 = require('link');
const navigation_1 = require('navigation');
const lucide_ui = require('icons');
const i18n = require('translations');
const money_1 = require('lib/money');
const client_1 = require('lib/supabase/client');
function FarmProductsBlock({ farmSlug, farmId, farmName, products, }) {
    const router = (0, navigation_1.useRouter)();
    const t = (0, i18n.useTranslations)('farmDetail.products');
    const locale = (0, i18n.useLocale)();
    const [openReserveId, setOpenReserveId] = (0, ui.useState)(null);
    const [quantities, setQuantities] = (0, ui.useState)({});
    const [reserving, setReserving] = (0, ui.useState)(false);
    const [confirmedId, setConfirmedId] = (0, ui.useState)(null);
    const getQty = (id) => quantities[id] || 1;
    const changeQty = (id, delta) => {
        setQuantities((prev) => {
            const current = prev[id] || 1;
            const next = Math.max(1, Math.min(20, current + delta));
            return { ...prev, [id]: next };
        });
    };
    const handleReserveClick = async (prod) => {
        const supabase = (0, client_1.createClient)();
        const { data: { user }, } = await supabase.auth.getUser();
        if (!user) {
            const currentUrl = `/farms/${farmSlug}`;
            router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
            return;
        }
        setOpenReserveId((prev) => (prev === prod.id ? null : prod.id));
    };
    const handleConfirmReservation = async (prod) => {
        const supabase = (0, client_1.createClient)();
        const { data: { user }, } = await supabase.auth.getUser();
        if (!user) {
            const currentUrl = `/farms/${farmSlug}`;
            router.push(`/login?redirect=${encodeURIComponent(currentUrl)}`);
            return;
        }
        setReserving(true);
        try {
            const qty = getQty(prod.id);
            if (farmId) {
                await supabase.from('product_reservations').insert({
                    product_id: prod.id,
                    tourist_id: user.id,
                    pickup_farm_id: farmId,
                    qty,
                    status: 'reserved',
                });
            }
            setConfirmedId(prod.id);
        }
        catch (err) {
            window.alert(err.message);
        }
        finally {
            setReserving(false);
        }
    };
    if (!products || products.length === 0) {
        return null;
    }
    return (h("div", { id: "products", style: {
            marginTop: '36px',
            borderTop: '1px solid var(--line)',
            paddingTop: '24px',
            scrollMarginTop: '90px',
        } },
        h("p", { className: "section-kicker" }, t('kicker')),
        h("h2", { style: {
                fontSize: '20px',
                letterSpacing: '-0.5px',
                margin: '4px 0 6px',
                color: 'var(--ink)',
            } }, t('heading')),
        h("p", { style: { fontSize: '12px', color: 'var(--muted)', margin: '0 0 16px' } }, t('subhead')),
        h("div", { style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '14px',
            } }, products.map((prod) => {
            const isOpen = openReserveId === prod.id;
            const isConfirmed = confirmedId === prod.id;
            const currentQty = getQty(prod.id);
            return (h("div", { key: prod.id, style: {
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                } },
                h("div", { style: {
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '8px',
                    } },
                    h("div", null,
                        h("div", { style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                flexWrap: 'wrap',
                            } },
                            h("span", { style: {
                                    fontSize: '13.5px',
                                    fontWeight: 700,
                                    color: 'var(--ink)',
                                } }, prod.name)),
                        h("div", { style: { fontSize: '11px', color: 'var(--muted)', marginTop: '2px' } },
                            prod.unit,
                            " ",
                            prod.detail ? `· ${prod.detail}` : '')),
                    h("div", { style: {
                            fontWeight: 700,
                            fontSize: '13.5px',
                            color: 'var(--forest)',
                            whiteSpace: 'nowrap',
                        } }, (0, money_1.formatRupees)(prod.price_paise, locale))),
                !isConfirmed && (h("div", { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '2px' } },
                    h("button", { type: "button", onClick: () => handleReserveClick(prod), style: {
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '7px 12px',
                            background: isOpen ? 'var(--forest)' : 'var(--mint)',
                            color: isOpen ? '#ffffff' : 'var(--forest)',
                            border: '1px solid #c2d6be',
                            borderRadius: '2px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                        } },
                        h(lucide_ui.ShoppingBag, { size: 12 }),
                        h("span", null, isOpen ? t('closeReserve') : t('reserveForPickup'))))),
                isOpen && !isConfirmed && (h("div", { style: {
                        borderTop: '1px solid var(--line)',
                        paddingTop: '10px',
                        marginTop: '4px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                    } },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        } },
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)', fontWeight: 600 } }, t('quantity')),
                        h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                            h("button", { type: "button", onClick: () => changeQty(prod.id, -1), disabled: currentQty <= 1, style: {
                                    width: '24px',
                                    height: '24px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    border: '1px solid var(--line)',
                                    background: '#ffffff',
                                    cursor: currentQty <= 1 ? 'not-allowed' : 'pointer',
                                    color: 'var(--ink)',
                                    fontSize: '12px',
                                }, "aria-label": t('decreaseQty') },
                                h(lucide_ui.Minus, { size: 11 })),
                            h("span", { style: { fontSize: '12px', fontWeight: 700, minWidth: '16px', textAlign: 'center' } }, currentQty),
                            h("button", { type: "button", onClick: () => changeQty(prod.id, 1), style: {
                                    width: '24px',
                                    height: '24px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    border: '1px solid var(--line)',
                                    background: '#ffffff',
                                    cursor: 'pointer',
                                    color: 'var(--ink)',
                                    fontSize: '12px',
                                }, "aria-label": t('increaseQty') },
                                h(lucide_ui.Plus, { size: 11 })))),
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: '#f1f5ee',
                            padding: '6px 10px',
                            fontSize: '11px',
                        } },
                        h("span", { style: { color: 'var(--muted)' } }, t('totalPrice')),
                        h("strong", { style: { color: 'var(--ink)', fontSize: '12.5px' } }, (0, money_1.formatRupees)(prod.price_paise * currentQty, locale))),
                    h("p", { style: { margin: 0, fontSize: '10.5px', color: 'var(--muted)', lineHeight: 1.4 } }, t('payDirectNote', { farmName })),
                    h("button", { type: "button", onClick: () => handleConfirmReservation(prod), disabled: reserving, style: {
                            background: 'var(--forest)',
                            color: '#ffffff',
                            border: 'none',
                            padding: '9px 12px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: reserving ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                        } }, reserving ? (h("span", null, t('reserving'))) : (h(Fragment, null,
                        h("span", null, t('confirmReservation', { qty: currentQty, unit: prod.unit })),
                        h(lucide_ui.ArrowRight, { size: 12 })))))),
                isConfirmed && (h("div", { style: {
                        background: 'var(--mint)',
                        border: '1px solid #c2d6be',
                        padding: '10px',
                        fontSize: '11px',
                        color: 'var(--forest)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                    } },
                    h("div", { style: { display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700 } },
                        h(lucide_ui.Check, { size: 14 }),
                        h("span", null, t('reservedSuccess'))),
                    h("p", { style: { margin: 0, fontSize: '10.5px', color: '#3d5e4b' } }, t('reservedSuccessDesc', { qty: currentQty, name: prod.name, farmName })),
                    h("div", { style: { display: 'flex', gap: '10px', marginTop: '4px' } },
                        h(link_1.default, { href: "/dashboard?view=tourist", style: { color: 'var(--forest)', fontWeight: 700, textDecoration: 'underline' } }, t('viewDashboard')),
                        h(link_1.default, { href: `/book/${farmSlug}`, style: { color: 'var(--forest)', fontWeight: 700, textDecoration: 'underline' } }, t('bookStay')))))));
        }))));
}
});
