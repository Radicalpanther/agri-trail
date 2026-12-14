define('app/explore/page', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ExplorePage;
const loading_1 = require('app/explore/loading');
const ui = require('ui');
const navigation_1 = require('navigation');
const FarmGrid_1 = require('components/FarmGrid');
const queries_1 = require('lib/supabase/queries');
function ExploreContent() {
    const router = (0, navigation_1.useRouter)();
    const searchParams = (0, navigation_1.useSearchParams)();
    const [farms, setFarms] = (0, ui.useState)([]);
    const [crops, setCrops] = (0, ui.useState)([]);
    const [farmCropsMap, setFarmCropsMap] = (0, ui.useState)({});
    const [loading, setLoading] = (0, ui.useState)(true);
    (0, ui.useEffect)(() => {
        let isMounted = true;
        (0, queries_1.fetchBrowserFarmsWithCrops)().then((data) => {
            if (isMounted) {
                setFarms(data.farms);
                setCrops(data.crops);
                setFarmCropsMap(data.farmCropsMap);
                setLoading(false);
            }
        });
        return () => {
            isMounted = false;
        };
    }, []);
    const currentFilter = searchParams.get('filter') || 'all';
    const currentSort = searchParams.get('sort') || 'recommended';
    const searchWhere = searchParams.get('where')?.trim().toLowerCase() || '';
    const searchWhen = searchParams.get('when')?.trim().toLowerCase() || '';
    const searchExperience = searchParams.get('experience')?.trim().toLowerCase() || '';
    const currentMonth = (0, ui.useMemo)(() => new Date().getMonth(), []);
    const updateQuery = (key, value) => {
        const params = new URLSearchParams(searchParams.toString());
        if (!value || (key === 'filter' && value === 'all') || (key === 'sort' && value === 'recommended')) {
            params.delete(key);
        }
        else {
            params.set(key, value);
        }
        const query = params.toString();
        router.push(query ? `/explore?${query}` : '/explore');
    };
    const currentMonthHarvestCropIds = (0, ui.useMemo)(() => {
        const set = new Set();
        crops.forEach((c) => {
            if (c.harvestMonths.includes(currentMonth)) {
                set.add(c.id);
            }
        });
        return set;
    }, [crops, currentMonth]);
    const fruitSeasonFarmSlugs = (0, ui.useMemo)(() => {
        const set = new Set();
        Object.entries(farmCropsMap).forEach(([slug, cropIds]) => {
            if (cropIds.some((cid) => currentMonthHarvestCropIds.has(cid))) {
                set.add(slug);
            }
        });
        return set;
    }, [farmCropsMap, currentMonthHarvestCropIds]);
    const filteredFarms = (0, ui.useMemo)(() => {
        let result = [...farms];
        if (searchWhere) {
            result = result.filter((f) => f.place.toLowerCase().includes(searchWhere) ||
                f.region.toLowerCase().includes(searchWhere) ||
                f.name.toLowerCase().includes(searchWhere));
        }
        if (searchWhen) {
            const monthShorts = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            const monthFulls = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
            const lower = searchWhen.toLowerCase();
            let mIdx = monthShorts.findIndex((m) => lower.includes(m));
            if (mIdx === -1) {
                mIdx = monthFulls.findIndex((m) => lower.includes(m));
            }
            if (mIdx === -1) {
                const parsed = new Date(searchWhen);
                if (!isNaN(parsed.getTime())) {
                    mIdx = parsed.getMonth();
                }
            }
            if (mIdx !== -1) {
                const activeCropSlugs = new Set();
                crops.forEach((c) => {
                    if (c.harvestMonths.includes(mIdx)) {
                        c.linkedFarmSlugs.forEach((slug) => activeCropSlugs.add(slug));
                    }
                });
                result = result.filter((f) => activeCropSlugs.has(f.slug));
            }
        }
        if (searchExperience) {
            result = result.filter((f) => f.type.toLowerCase().includes(searchExperience) ||
                f.tag.toLowerCase().includes(searchExperience) ||
                f.description.toLowerCase().includes(searchExperience));
        }
        if (currentFilter === 'top-rated') {
            result = result.filter((f) => Number(f.rating) >= 4.7);
        }
        else if (currentFilter === 'budget') {
            result = result.filter((f) => f.pricePaise <= 200000);
        }
        else if (currentFilter === 'fruit-season') {
            result = result.filter((f) => fruitSeasonFarmSlugs.has(f.slug) ||
                f.type.toLowerCase().includes('fruit') ||
                f.tag.toLowerCase().includes('seasonal'));
        }
        else if (currentFilter === 'coast') {
            result = result.filter((f) => f.place.toLowerCase().includes('ratnagiri') ||
                f.region.toLowerCase().includes('konkan') ||
                f.amenities.some((a) => a.toLowerCase().includes('coast')) ||
                f.description.toLowerCase().includes('konkan') ||
                f.description.toLowerCase().includes('coastal'));
        }
        else if (currentFilter === 'mountains') {
            result = result.filter((f) => f.region.toLowerCase().includes('himachal') ||
                f.region.toLowerCase().includes('kashmir') ||
                f.region.toLowerCase().includes('uttarakhand') ||
                f.type.toLowerCase().includes('mountain') ||
                f.description.toLowerCase().includes('himalayan'));
        }
        else if (currentFilter === 'tea-coffee') {
            result = result.filter((f) => f.type.toLowerCase().includes('tea') ||
                f.type.toLowerCase().includes('coffee') ||
                f.name.toLowerCase().includes('tea') ||
                f.name.toLowerCase().includes('coffee'));
        }
        if (currentSort === 'price-asc') {
            result.sort((a, b) => a.pricePaise - b.pricePaise);
        }
        else if (currentSort === 'rating' || currentFilter === 'top-rated') {
            result.sort((a, b) => Number(b.rating) - Number(a.rating));
        }
        return result;
    }, [
        farms,
        crops,
        currentFilter,
        currentSort,
        searchWhere,
        searchWhen,
        searchExperience,
        fruitSeasonFarmSlugs,
    ]);
    if (loading)
        return h(loading_1.default, null);
    return (h(Fragment, null,
        h("section", { className: "page-intro" },
            h("div", null,
                h("p", { className: "section-kicker" }, "The good kind of getaway"),
                h("h1", null, "Explore farm stays."),
                h("p", null, "Trade the city rush for muddy feet, open skies and a table set by the people who grew it."),
                (searchWhere || searchWhen || searchExperience) && (h("p", { style: {
                        fontSize: '12px',
                        color: 'var(--forest)',
                        fontWeight: 700,
                        marginTop: '6px',
                    } },
                    "Active search:",
                    ' ',
                    [searchWhere, searchWhen, searchExperience]
                        .filter(Boolean)
                        .join(' · ')))),
            h("div", { className: "result-count" },
                h("strong", null, filteredFarms.length),
                h("span", null, "stays & experiences"))),
        h("div", { className: "filter-row" },
            h("button", { className: currentFilter === 'all' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'all'), type: "button" }, "All stays"),
            h("button", { className: currentFilter === 'top-rated' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'top-rated'), type: "button" }, "Top rated"),
            h("button", { className: currentFilter === 'budget' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'budget'), type: "button" }, "Under \u20B92,000"),
            h("button", { className: currentFilter === 'fruit-season' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'fruit-season'), type: "button" }, "Fruit season"),
            h("button", { className: currentFilter === 'coast' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'coast'), type: "button" }, "Near the coast"),
            h("button", { className: currentFilter === 'mountains' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'mountains'), type: "button" }, "Himalayas & Hills"),
            h("button", { className: currentFilter === 'tea-coffee' ? 'filter-active' : '', onClick: () => updateQuery('filter', 'tea-coffee'), type: "button" }, "Tea & Coffee"),
            h("div", { className: "filter-more", style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                h("span", { style: {
                        fontSize: '11px',
                        color: 'var(--muted)',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        letterSpacing: '0.8px',
                    } }, "Sort"),
                h("select", { value: currentSort, onChange: (e) => updateQuery('sort', e.target.value), style: {
                        border: '1px solid var(--line)',
                        padding: '7px 10px',
                        fontSize: '11px',
                        color: 'var(--ink)',
                        background: '#ffffff',
                        cursor: 'pointer',
                    }, "aria-label": "Sort stays" },
                    h("option", { value: "recommended" }, "Recommended"),
                    h("option", { value: "price-asc" }, "Price: Low to high"),
                    h("option", { value: "rating" }, "Rating")))),
        h("section", { className: "section explore-section" }, filteredFarms.length > 0 ? (h(FarmGrid_1.FarmGrid, { farms: filteredFarms, alternateTags: true })) : (h("div", { style: {
                border: '1px solid var(--line)',
                background: '#ffffff',
                padding: '60px 24px',
                textAlign: 'center',
            } },
            h("p", { style: {
                    fontSize: '16px',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    margin: '0 0 8px',
                } }, "No farm stays match these filters"),
            h("p", { style: {
                    fontSize: '13px',
                    color: 'var(--muted)',
                    lineHeight: 1.6,
                    maxWidth: '460px',
                    margin: '0 auto 20px',
                } }, "Try clearing specific filters or resetting your search to explore all available farm stays."),
            h("button", { type: "button", onClick: () => router.push('/explore'), className: "primary-btn", style: { padding: '10px 18px', fontSize: '12px' } }, "Reset all filters"))))));
}
function ExplorePage() {
    return (h(ui.Suspense, { fallback: h(loading_1.default, null) },
        h(ExploreContent, null)));
}
});
