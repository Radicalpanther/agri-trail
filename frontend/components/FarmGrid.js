define('components/FarmGrid', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmGrid = FarmGrid;
const FarmCard_1 = require('components/FarmCard');
function FarmGrid({ farms, alternateTags = false }) {
    return (h("div", { className: "farm-grid" }, farms.map((farm, index) => (h(FarmCard_1.FarmCard, { key: `${farm.slug}-${index}`, farm: farm, tagOverride: alternateTags ? (index % 2 === 1 ? 'Seasonal' : 'Top rated') : undefined })))));
}
});
