define('components/HarvestCalendar', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HarvestCalendar = HarvestCalendar;
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const i18n = require('translations');
const mock_data_1 = require('lib/mock-data');
const money_1 = require('lib/money');
const queries_1 = require('lib/supabase/queries');
const MONTH_NAMES = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];
const MONTH_KEYS = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
];
const FULL_MONTH_NAMES = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];
function getMatchingActivity(farm, monthIndex, activities) {
    const monthActivity = activities.find((a) => a.farmSlug === farm.slug && a.bestMonths.includes(monthIndex));
    if (monthActivity) {
        return monthActivity.name;
    }
    const farmActivity = activities.find((a) => a.farmSlug === farm.slug &&
        (a.kind === 'farming' || a.kind === 'culinary'));
    if (farmActivity) {
        return farmActivity.name;
    }
    if (farm.type) {
        const parts = farm.type.split('·').map((p) => p.trim());
        return parts[1] || parts[0] || 'Farm harvest tour';
    }
    return 'Seasonal farm walk';
}
function HarvestCalendar() {
    const t = (0, i18n.useTranslations)('home.calendar');
    const tMonths = (0, i18n.useTranslations)('search.months');
    const [crops, setCrops] = (0, ui.useState)(() => (0, mock_data_1.getAllCrops)());
    const [allFarms, setAllFarms] = (0, ui.useState)(() => (0, mock_data_1.getAllFarms)());
    const [activities, setActivities] = (0, ui.useState)(() => (0, mock_data_1.getAllActivities)());
    (0, ui.useEffect)(() => {
        (0, queries_1.fetchBrowserFarmsWithCrops)().then((data) => {
            if (data.crops && data.crops.length > 0)
                setCrops(data.crops);
            if (data.farms && data.farms.length > 0)
                setAllFarms(data.farms);
            if (data.activities && data.activities.length > 0) {
                setActivities(data.activities);
            }
        });
    }, []);
    const actualCurrentMonth = (0, ui.useMemo)(() => new Date().getMonth(), []);
    const [selectedMonth, selectMonth] = (0, ui.useState)(actualCurrentMonth);
    const setSelectedMonth = month => changeView(()=>selectMonth(month));
    const staysPerMonth = (0, ui.useMemo)(() => {
        return Array.from({ length: 12 }, (_, m) => {
            const activeCrops = crops.filter((crop) => crop.harvestMonths.includes(m));
            const activeSlugs = new Set(activeCrops.flatMap((crop) => crop.linkedFarmSlugs));
            return allFarms.filter((farm) => activeSlugs.has(farm.slug));
        });
    }, [crops, allFarms]);
    const activeCrops = (0, ui.useMemo)(() => {
        return crops.filter((crop) => crop.harvestMonths.includes(selectedMonth));
    }, [crops, selectedMonth]);
    const matchingFarms = (0, ui.useMemo)(() => {
        return staysPerMonth[selectedMonth] || [];
    }, [staysPerMonth, selectedMonth]);
    const nextMonthIndex = (0, ui.useMemo)(() => {
        for (let offset = 1; offset < 12; offset++) {
            const candidate = (selectedMonth + offset) % 12;
            if (staysPerMonth[candidate].length > 0) {
                return candidate;
            }
        }
        return selectedMonth;
    }, [selectedMonth, staysPerMonth]);
    const selectedMonthName = tMonths(MONTH_KEYS[selectedMonth]);
    const displayedFarms = matchingFarms.slice(0, 3);
    const inSeasonText = activeCrops.length > 0
        ? activeCrops.map((c) => c.name).join(', ')
        : t('noneOffSeason');
    return (h("section", { className: "section", id: "harvest-calendar", style: { paddingBottom: '90px', scrollMarginTop: '85px' } },
        h("div", { style: { marginBottom: '22px' } },
            h("p", { className: "section-kicker", style: { margin: '0 0 6px' } }, t('kicker')),
            h("h2", { style: {
                    fontSize: '36px',
                    letterSpacing: '-1.5px',
                    lineHeight: 1.1,
                    margin: '0 0 8px',
                    color: 'var(--ink)',
                    fontFamily: 'inherit',
                } }, t('heading')),
            h("p", { style: {
                    color: 'var(--muted)',
                    fontSize: '14px',
                    lineHeight: 1.6,
                    margin: 0,
                    fontFamily: 'inherit',
                } }, t('subhead'))),
        h("div", { className: "seasonal-months-grid", role: "tablist", "aria-label": "Seasonal calendar months" }, MONTH_KEYS.map((key, index) => {
            const isSelected = selectedMonth === index;
            const isActualCurrent = actualCurrentMonth === index;
            const hasStays = staysPerMonth[index].length > 0;
            const isFaded = !hasStays && !isSelected;
            return (h("button", { key: key, type: "button", role: "tab", "aria-selected": isSelected, "aria-label": tMonths(key), onClick: () => setSelectedMonth(index), className: `seasonal-month-btn ${isSelected ? 'is-active' : ''} ${isFaded ? 'is-faded' : ''}` },
                h("span", null, tMonths(key)),
                isActualCurrent && (h("span", { className: "gold-dot", title: "Current month", "aria-hidden": "true" }))));
        })),
        h("p", { style: {
                fontSize: '13px',
                color: 'var(--muted)',
                margin: '14px 0 20px',
                lineHeight: 1.5,
                fontFamily: 'inherit',
            } },
            t('inSeasonInMonth', { month: selectedMonthName }),
            ' ',
            h("span", { style: { color: 'var(--ink)', fontWeight: 600 } }, inSeasonText)),
        displayedFarms.length > 0 ? (h("div", null,
            h("div", { style: {
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                } }, displayedFarms.map((farm, idx) => {
                const activity = getMatchingActivity(farm, selectedMonth, activities);
                return (h("div", { key: farm.slug, className: "seasonal-stay-row", style: {
                        borderTop: idx > 0 ? '1px solid var(--line)' : 'none',
                    } },
                    h("div", { style: { flex: '1.2', minWidth: 0 } },
                        h("div", { style: {
                                fontWeight: 700,
                                fontSize: '14px',
                                color: 'var(--ink)',
                                lineHeight: 1.3,
                            } },
                            h(link_1.default, { href: `/farms/${farm.slug}`, className: "seasonal-row-link", style: { color: 'inherit', textDecoration: 'none' } }, farm.name)),
                        h("div", { style: {
                                fontSize: '12px',
                                color: 'var(--muted)',
                                marginTop: '2px',
                            } }, farm.place)),
                    h("div", { style: {
                            flex: '1',
                            minWidth: 0,
                            fontSize: '13px',
                            fontWeight: 600,
                            color: 'var(--forest)',
                        } }, activity),
                    h("div", { className: "seasonal-stay-row-right", style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '18px',
                            flexShrink: 0,
                            justifyContent: 'flex-end',
                        } },
                        h("span", { style: { fontSize: '13px', color: 'var(--ink)' } },
                            h("strong", null, (0, money_1.formatRupees)(farm.pricePaise)),
                            h("span", { style: {
                                    fontSize: '11px',
                                    color: 'var(--muted)',
                                    marginLeft: '4px',
                                } }, t('perNight'))),
                        h("span", { style: {
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '12px',
                                fontWeight: 700,
                                color: 'var(--forest)',
                                pointerEvents: 'none',
                            } },
                            t('viewStay'),
                            " ",
                            h(lucide_ui.ArrowRight, { size: 13 })))));
            })),
            matchingFarms.length > 3 && (h("div", { style: { marginTop: '14px' } },
                h(link_1.default, { href: `/explore?when=${encodeURIComponent(FULL_MONTH_NAMES[selectedMonth].toLowerCase())}`, style: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: 'var(--forest)',
                        textDecoration: 'none',
                    } },
                    t('seeAllStays', { count: matchingFarms.length, month: selectedMonthName }),
                    ' ',
                    h(lucide_ui.ArrowRight, { size: 14 })))))) : (h("div", { style: {
                border: '1px solid var(--line)',
                background: '#ffffff',
                padding: '36px 20px',
                textAlign: 'center',
                fontFamily: 'inherit',
            } },
            h("p", { style: {
                    fontSize: '14px',
                    color: 'var(--muted)',
                    margin: '0 0 16px',
                    lineHeight: 1.5,
                } }, t('quietMonth')),
            h("button", { type: "button", onClick: () => setSelectedMonth(nextMonthIndex), style: {
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    background: 'var(--forest)',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                } },
                t('jumpToMonth', { month: tMonths(MONTH_KEYS[nextMonthIndex]) }),
                " ",
                h(lucide_ui.ArrowRight, { size: 14 })))),
        h("p", { style: {
                fontSize: '11px',
                color: 'var(--muted)',
                marginTop: '16px',
                lineHeight: 1.5,
                fontFamily: 'inherit',
            } }, t('footnote'))));
}
});
