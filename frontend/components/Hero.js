define('components/Hero', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Hero = Hero;
const link_1 = require('link');
const lucide_ui = require('icons');
const server_1 = require('translations');
function Hero() {
    const t = (0, server_1.getTranslations)('home.hero');
    const headlineLines = t('headline').split('\n');
    return (h("section", { className: "hero" },
        h("div", { className: "hero-image" }),
        h("div", { className: "hero-content" },
            h("h1", null, headlineLines.map((line, idx) => (h("span", { key: idx, style: { display: 'block' } }, line)))),
            h("p", null, t('subhead')),
            h("div", { className: "hero-ctas" },
                h(link_1.default, { className: "primary-btn", href: "/explore" },
                    t('exploreStays'),
                    " ",
                    h(lucide_ui.ArrowRight, { size: 17 })),
                h(link_1.default, { className: "text-btn", href: "/#story" },
                    t('howItWorks'),
                    " ",
                    h(lucide_ui.CircleHelp, { size: 16 }))))));
}
});
