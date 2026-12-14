define('app/farms/[slug]/page', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateStaticParams = generateStaticParams;
exports.default = FarmDetailPage;
const LoadingSkeleton_1 = require('components/LoadingSkeleton');
const ui = require('ui');
const link_1 = require('link');
const navigation_1 = require('navigation');
const server_1 = require('translations');
const lucide_ui = require('icons');
const mock_data_1 = require('lib/mock-data');
const queries_server_1 = require('lib/supabase/queries-server');
const money_1 = require('lib/money');
const VerifiedBadge_1 = require('components/VerifiedBadge');
const EcoScore_1 = require('components/EcoScore');
const FarmReviews_1 = require('components/FarmReviews');
const FarmImage_1 = require('components/FarmImage');
const FarmProductsBlock_1 = require('components/FarmProductsBlock');
const FarmDayFlow_1 = require('components/FarmDayFlow');
function generateStaticParams() {
    return (0, mock_data_1.getAllFarms)().map((farm) => ({
        slug: farm.slug,
    }));
}
function FarmDetailPage({ params, }) {
    const { slug } = params;
    const t = (0, server_1.getTranslations)('farmDetail');
    const locale = (0, server_1.getLocale)();
    const farm = (0, queries_server_1.fetchServerFarmBySlug)(slug);
    if (!farm) {
        (0, navigation_1.notFound)();
    }
    const raw = farm.raw || {};
    const activities = farm.activities || [];
    const products = farm.products || [];
    const reviews = farm.reviewList || [];
    const nearbyProducts = (0, queries_server_1.fetchNearbyFarmProducts)(farm.id, Number(raw.lat || farm.lat || 17.0016), Number(raw.lng || farm.lng || 73.312), 15);
    const stayOverviewCard = (h("div", { className: "booking-form", style: { marginTop: '28px' } },
        h("div", { className: "form-header" },
            h("div", null,
                h("p", { className: "section-kicker" }, t('experienceTheLand')),
                h("h2", { style: { fontSize: '20px', margin: '4px 0 0' } }, t('stayOverview'))),
            h("span", null,
                h("strong", null, (0, money_1.formatRupees)(farm.pricePaise, locale)),
                " ",
                t('perGuest'))),
        h("div", { style: {
                border: '1px solid var(--line)',
                background: '#ffffff',
                padding: '14px 16px',
                marginBottom: '16px',
            } },
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '6px',
                } },
                h("div", { style: { fontWeight: 700, fontSize: '13px', color: 'var(--ink)' } }, t('hostedBy', { host: raw.host_name || farm.hostName || t('defaultHost') })),
                farm.verified && h(VerifiedBadge_1.VerifiedBadge, { size: "sm" })),
            h("p", { style: {
                    color: 'var(--muted)',
                    fontSize: '12px',
                    lineHeight: 1.5,
                    margin: 0,
                } }, t('hostedByDesc', { host: raw.host_name || farm.hostName || t('defaultHost') }))),
        raw.allows_day_visit && raw.day_visit_price_paise && (h("div", { style: {
                border: '1px solid var(--line)',
                background: 'var(--mint)',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '12px',
            } },
            h("div", { style: { fontWeight: 700, color: 'var(--forest)', marginBottom: '4px' } }, t('dayVisitsAvailable')),
            h("div", { style: { color: 'var(--muted)' } }, t('dayVisitPriceTime', {
                price: (0, money_1.formatRupees)(raw.day_visit_price_paise, locale),
                start: raw.day_visit_start?.slice(0, 5) || '',
                end: raw.day_visit_end?.slice(0, 5) || '',
            })))),
        h(link_1.default, { className: "primary-btn submit-btn", href: `/book/${farm.slug}`, style: { textDecoration: 'none' } },
            t('continueToReservation'),
            " ",
            h(lucide_ui.ArrowRight, { size: 17 })),
        h("p", { className: "form-note" }, t('noPaymentNote'))));
    const farmDetailsContent = (h("div", null,
        h("div", { className: "booking-photo" },
            h(FarmImage_1.FarmImage, { src: farm.image, alt: farm.name })),
        Array.isArray(farm.images) && farm.images.length > 1 && (h("div", { style: {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))',
                gap: '8px',
                marginTop: '8px',
                marginBottom: '14px',
            } }, farm.images.map((img, idx) => (h("div", { key: idx, style: {
                height: '56px',
                border: '1px solid var(--line)',
                overflow: 'hidden',
                background: 'var(--cream)',
            } },
            h(FarmImage_1.FarmImage, { src: img, alt: `${farm.name} photo ${idx + 1}`, style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' } })))))),
        h("div", { className: "booking-copy" },
            h("p", { className: "section-kicker" }, t('ruralReset')),
            h("div", { style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' } },
                h("h1", { style: { margin: 0 } }, farm.name),
                farm.verified && h(VerifiedBadge_1.VerifiedBadge, { size: "md" })),
            h("p", { className: "muted" },
                h(lucide_ui.MapPin, { size: 14 }),
                " ",
                farm.place,
                " \u00B7",
                ' ',
                h(lucide_ui.Star, { size: 14, fill: "currentColor" }),
                " ",
                farm.rating,
                " (",
                t('reviewsCount', { count: farm.reviews }),
                ")"),
            h("p", null, farm.description),
            h("div", { className: "amenities" },
                h("span", null,
                    h(lucide_ui.Leaf, { size: 16 }),
                    " ",
                    t('amenities.organicMeals')),
                h("span", null,
                    h(lucide_ui.Users, { size: 16 }),
                    " ",
                    t('amenities.sleeps', { count: farm.sleeps })),
                h("span", null,
                    h(lucide_ui.Clock3, { size: 16 }),
                    " ",
                    t('amenities.flexibleCheckIn')),
                raw.allows_day_visit && (h("span", null,
                    h(lucide_ui.Sun, { size: 16 }),
                    " ",
                    t('amenities.dayVisitsAllowed')))),
            h(EcoScore_1.EcoScore, { guests: 2, nights: 1, organicPct: raw.organic_pct ?? farm.organicPct ?? 85 }),
            activities.length > 0 && (h("div", { style: { marginTop: '36px', borderTop: '1px solid var(--line)', paddingTop: '28px' } },
                h(FarmDayFlow_1.FarmDayFlow, { farm: farm, activities: activities }))))));
    return (h("section", { className: "booking-page" },
        h(link_1.default, { className: "back-link", href: "/explore" }, t('backToFarms')),
        h("div", { className: "booking-layout" },
            h("div", null, farmDetailsContent),
            h("div", null, stayOverviewCard)),
        products.length > 0 && (h(ui.Suspense, { fallback: h("div", { id: "products", style: { marginTop: '36px', scrollMarginTop: '90px', color: 'var(--muted)', fontSize: '12px' } },
                h(LoadingSkeleton_1.ListSkeleton, { label: t('loadingProducts') })) },
            h(FarmProductsBlock_1.FarmProductsBlock, { farmSlug: farm.slug, farmId: farm.id, farmName: farm.name, products: products }))),
        nearbyProducts.length > 0 && (h("div", { style: { marginTop: '36px', borderTop: '1px solid var(--line)', paddingTop: '24px' } },
            h("p", { className: "section-kicker" }, t('nearby.kicker')),
            h("h2", { style: { fontSize: '20px', letterSpacing: '-0.5px', margin: '4px 0 6px', color: 'var(--ink)' } }, t('nearby.heading')),
            h("p", { style: { fontSize: '12px', color: 'var(--muted)', margin: '0 0 16px' } }, t('nearby.description')),
            h("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' } }, nearbyProducts.map((prod) => (h(link_1.default, { key: prod.id, href: `/farms/${prod.farm.slug}`, className: "nearby-prod-link", style: {
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                } },
                h("div", null,
                    h("div", { style: { fontSize: '13px', fontWeight: 700, color: 'var(--ink)' } }, prod.name),
                    h("div", { style: { fontSize: '11px', color: 'var(--muted)' } },
                        prod.unit,
                        " \u00B7 ",
                        prod.farm.name,
                        " (",
                        t('nearby.distanceAway', { km: prod.farm.distanceKm ?? 0 }),
                        ")")),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                    h("div", { style: { fontWeight: 700, fontSize: '13px', color: 'var(--forest)' } }, (0, money_1.formatRupees)(prod.pricePaise, locale)),
                    h("span", { style: {
                            background: 'var(--mint)',
                            color: 'var(--forest)',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '4px 8px',
                            borderRadius: '2px',
                            whiteSpace: 'nowrap',
                        } }, t('nearby.reserveBtn'))))))))),
        h("div", { style: { marginTop: '36px', borderTop: '1px solid var(--line)', paddingTop: '24px' } },
            h(FarmReviews_1.FarmReviews, { farmId: farm.id, farmSlug: farm.slug, farmName: farm.name, initialRatingAvg: farm.rating, initialReviewCount: farm.reviews, initialReviews: reviews }))));
}
});
