define('components/PromiseBanner', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromiseBanner = PromiseBanner;
const link_1 = require('link');
const lucide_ui = require('icons');
const server_1 = require('translations');
function PromiseBanner() {
    const t = (0, server_1.getTranslations)('home.promise');
    return (h("section", { className: "promise" },
        h("div", { className: "promise-icon" },
            h(lucide_ui.Sprout, { size: 24 })),
        h("div", null,
            h("p", { className: "section-kicker" }, t('kicker')),
            h("h2", null, t('heading')),
            h("p", null, t('paragraph'))),
        h(link_1.default, { className: "outline-btn", href: "/dashboard" },
            t('listFarm'),
            " ",
            h(lucide_ui.ArrowRight, { size: 16 }))));
}
});
