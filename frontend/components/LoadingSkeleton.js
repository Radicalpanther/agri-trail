define('components/LoadingSkeleton', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Skeleton = Skeleton;
exports.FarmCardsSkeleton = FarmCardsSkeleton;
exports.ListSkeleton = ListSkeleton;
function Skeleton({ className }) {
    return h("div", { "aria-hidden": "true", className: `rounded bg-stone-200 animate-pulse motion-reduce:animate-none ${className}` });
}
function FarmCardsSkeleton({ count = 3 }) {
    return (h("div", { className: "farm-grid" }, Array.from({ length: count }, (_, index) => (h("div", { className: "farm-card", key: index },
        h(Skeleton, { className: "farm-image" }),
        h("div", { className: "farm-body space-y-3" },
            h(Skeleton, { className: "h-5 w-3/4" }),
            h(Skeleton, { className: "h-3 w-1/2" }),
            h(Skeleton, { className: "h-3 w-1/3" }),
            h("div", { className: "farm-price" },
                h(Skeleton, { className: "h-5 w-20" }),
                h(Skeleton, { className: "h-8 w-24" }))))))));
}
function ListSkeleton({ label }) {
    return (h("div", { role: "status", "aria-label": label, className: "space-y-4 rounded border border-stone-200 bg-white p-5" },
        h(Skeleton, { className: "h-6 w-2/3" }),
        [0, 1, 2].map(row => (h("div", { key: row, className: "flex items-center gap-3 border-t border-stone-100 pt-4" },
            h(Skeleton, { className: "size-12 shrink-0" }),
            h("div", { className: "flex-1 space-y-2" },
                h(Skeleton, { className: "h-4 w-2/3" }),
                h(Skeleton, { className: "h-3 w-1/2" })))))));
}
});
