define('app/page', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = HomePage;
const server_1 = require('translations');
const Hero_1 = require('components/Hero');
const SearchBar_1 = require('components/SearchBar');
const FeaturedFarms_1 = require('components/FeaturedFarms');
const ProduceSection_1 = require('components/ProduceSection');
const PromiseBanner_1 = require('components/PromiseBanner');
const HarvestCalendar_1 = require('components/HarvestCalendar');
function HomePage() {
    const t = (0, server_1.getTranslations)('home.story');
    const headingLines = t('heading').split('\n');
    return (h(Fragment, null,
        h(Hero_1.Hero, null),
        h(SearchBar_1.SearchBar, null),
        h("section", { className: "section intro-grid", id: "story" },
            h("div", null,
                h("p", { className: "section-kicker" }, t('kicker')),
                h("h2", null, headingLines.map((line, idx) => (h("span", { key: idx, style: { display: 'block' } }, line))))),
            h("div", { className: "intro-copy" },
                h("p", null, t('paragraph')),
                h("div", { className: "stat-row" },
                    h("div", null,
                        h("strong", null, t('statDirectPercent')),
                        h("span", null, t('statDirectLabel'))),
                    h("div", null,
                        h("strong", null, t('statExperiencesCount')),
                        h("span", null, t('statExperiencesLabel'))),
                    h("div", null,
                        h("strong", null, t('statRatingValue')),
                        h("span", null, t('statRatingLabel')))))),
        h(FeaturedFarms_1.FeaturedFarms, null),
        h(HarvestCalendar_1.HarvestCalendar, null),
        h(PromiseBanner_1.PromiseBanner, null),
        h(ProduceSection_1.ProduceSection, null)));
}
});
