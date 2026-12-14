define('components/FarmCard', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmCard = FarmCard;
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const money_1 = require('lib/money');
const VerifiedBadge_1 = require('components/VerifiedBadge');
const FarmImage_1 = require('components/FarmImage');
function FarmCard({ farm, tagOverride }) {
    const [isSaved, setIsSaved] = (0, ui.useState)(false);
    return (h("article", { className: "farm-card" },
        h("div", { className: "farm-image" },
            h(FarmImage_1.FarmImage, { src: farm.image, alt: farm.name }),
            h("span", { className: "image-tag" }, tagOverride || farm.tag),
            h("button", { className: "heart-btn", "aria-label": `Save ${farm.name}`, type: "button", onClick: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsSaved((prev) => !prev);
                } },
                h(lucide_ui.Heart, { size: 17, fill: isSaved ? 'currentColor' : 'none' }))),
        h("div", { className: "farm-body" },
            h("div", { className: "farm-title" },
                h("h3", null,
                    h(link_1.default, { href: `/farms/${farm.slug}`, className: "farm-card-link" }, farm.name)),
                h("span", null,
                    h(lucide_ui.Star, { size: 14, fill: "currentColor" }),
                    " ",
                    farm.rating)),
            h("p", { className: "muted" },
                h(lucide_ui.MapPin, { size: 14 }),
                " ",
                farm.place),
            farm.verified && (h("div", { style: { marginTop: '7px', marginBottom: '2px' } },
                h(VerifiedBadge_1.VerifiedBadge, { size: "sm" }))),
            h("p", { className: "farm-type" }, farm.type),
            h("div", { className: "farm-price" },
                h("span", null,
                    h("strong", null, (0, money_1.formatRupees)(farm.pricePaise)),
                    " / guest"),
                h("span", { className: "view-stay-btn" },
                    "View stay ",
                    h(lucide_ui.ArrowRight, { size: 14 }))))));
}
});
