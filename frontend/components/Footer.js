define('components/Footer', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Footer = Footer;
const link_1 = require('link');
const lucide_ui = require('icons');
const server_1 = require('translations');
function Footer() {
    const t = (0, server_1.getTranslations)('common');
    return (h("footer", { className: "footer" },
        h("div", { className: "footer-brand" },
            h(link_1.default, { className: "brand", href: "/" },
                h("span", { className: "brand-mark" },
                    h(lucide_ui.Leaf, { size: 17, fill: "currentColor" })),
                h("span", null,
                    "agri",
                    h("span", null, "trails"))),
            h("p", null, t('brandTagline'))),
        h("div", { className: "footer-links" },
            h("span", null, t('copyright', { year: new Date().getUTCFullYear() })),
            h(link_1.default, { href: "/#story" }, t('ourMission')),
            h(link_1.default, { href: "/#story" }, t('helpCentre')),
            h(link_1.default, { href: "/#story" }, t('privacy')))));
}
});
