define('app/book/[slug]/page', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateStaticParams = generateStaticParams;
exports.default = BookingPage;
const link_1 = require('link');
const navigation_1 = require('navigation');
const server_1 = require('translations');
const mock_data_1 = require('lib/mock-data');
const queries_server_1 = require('lib/supabase/queries-server');
const BookingForm_1 = require('components/BookingForm');
function generateStaticParams() {
    return (0, mock_data_1.getAllFarms)().map((farm) => ({
        slug: farm.slug,
    }));
}
function BookingPage({ params, }) {
    const { slug } = params;
    const t = (0, server_1.getTranslations)('booking');
    const farm = (0, queries_server_1.fetchServerFarmBySlug)(slug);
    if (!farm) {
        (0, navigation_1.notFound)();
    }
    const produce = (0, queries_server_1.fetchServerProduce)();
    return (h("section", { className: "booking-page min-w-0 w-full overflow-hidden" },
        h("div", { className: "mb-4 sm:mb-6" },
            h(link_1.default, { className: "back-link min-h-[44px] inline-flex items-center gap-1 text-xs font-bold text-[var(--forest)]", href: `/farms/${farm.slug}` }, t('backToFarm'))),
        h(BookingForm_1.BookingForm, { farm: farm, produce: produce })));
}
});
