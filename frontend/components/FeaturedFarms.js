define('components/FeaturedFarms', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeaturedFarms = FeaturedFarms;
const link_1 = require('link');
const lucide_ui = require('icons');
const queries_server_1 = require('lib/supabase/queries-server');
const FarmGrid_1 = require('components/FarmGrid');
function FeaturedFarms() {
    const farms = (0, queries_server_1.fetchServerFarms)();
    return (h("section", { className: "section", id: "farms" },
        h("div", { className: "section-heading" },
            h("div", null,
                h("p", { className: "section-kicker" }, "Handpicked by us"),
                h("h2", null,
                    "Find your kind of",
                    h("br", null),
                    "weekend.")),
            h(link_1.default, { className: "text-btn", href: "/explore" },
                "View all farm stays ",
                h(lucide_ui.ArrowRight, { size: 16 }))),
        h(FarmGrid_1.FarmGrid, { farms: farms.slice(0, 3) })));
}
});
