define('app/dashboard/loading', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = DashboardLoading;
const LoadingSkeleton_1 = require('components/LoadingSkeleton');
function DashboardLoading() {
    return (h("section", { role: "status", "aria-label": "Loading dashboard", className: "dashboard-page" },
        h("div", { className: "dashboard-head" },
            h("div", { className: "w-full max-w-lg space-y-3" },
                h(LoadingSkeleton_1.Skeleton, { className: "h-3 w-24" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-10 w-4/5" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-4 w-3/4" })),
            h(LoadingSkeleton_1.Skeleton, { className: "h-9 w-56 max-w-full" })),
        h("div", { className: "dashboard-stats" }, [0, 1, 2].map(stat => (h("div", { key: stat, className: "space-y-3 border border-stone-200 bg-white p-5" },
            h(LoadingSkeleton_1.Skeleton, { className: "h-3 w-24" }),
            h(LoadingSkeleton_1.Skeleton, { className: "h-8 w-16" }))))),
        h("div", { className: "dashboard-grid" },
            h(LoadingSkeleton_1.ListSkeleton, { label: "Loading active farm stays" }),
            h(LoadingSkeleton_1.ListSkeleton, { label: "Loading visitor bookings" }))));
}
});
