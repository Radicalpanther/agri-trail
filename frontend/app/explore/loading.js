define('app/explore/loading', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ExploreLoading;
const LoadingSkeleton_1 = require('components/LoadingSkeleton');
function ExploreLoading() {
    return (h("div", { role: "status", "aria-label": "Loading available farm stays" },
        h("div", { className: "page-intro" },
            h("div", { className: "w-full max-w-md space-y-4" },
                h(LoadingSkeleton_1.Skeleton, { className: "h-3 w-32" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-12 w-4/5" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-4 w-full" })),
            h(LoadingSkeleton_1.Skeleton, { className: "h-10 w-24" })),
        h("div", { className: "filter-row overflow-hidden" }, [0, 1, 2, 3, 4, 5, 6].map(filter => h(LoadingSkeleton_1.Skeleton, { key: filter, className: "h-9 w-24 shrink-0" }))),
        h("section", { className: "section explore-section" },
            h(LoadingSkeleton_1.FarmCardsSkeleton, { count: 6 }))));
}
});
