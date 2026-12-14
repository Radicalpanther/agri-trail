define('components/ProduceSection', (exports, require) => {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProductCategory = getProductCategory;
exports.getProduceImage = getProduceImage;
exports.hasRealImage = hasRealImage;
exports.getPlateColors = getPlateColors;
exports.ProduceSection = ProduceSection;
const link_1 = require('link');
const lucide_ui = require('icons');
const server_1 = require('translations');
const queries_server_1 = require('lib/supabase/queries-server');
const money_1 = require('lib/money');
function getProductCategory(name) {
    const lower = name.toLowerCase();
    if (/mango|apple|fruit/.test(lower))
        return 'Fruit';
    if (/saffron|mongra|pepper|spice|cardamom/.test(lower))
        return 'Spice';
    if (/ghee|milk|paneer|curd/.test(lower))
        return 'Dairy';
    if (/tea|coffee/.test(lower))
        return 'Tea';
    if (/rice|jowar|flour|wheat/.test(lower))
        return 'Grain';
    if (/jaggery|honey/.test(lower))
        return 'Sweet';
    return 'Farm produce';
}
function getProduceImage(name, customImage) {
    if (customImage && customImage.trim() && !customImage.includes('placeholder')) {
        return customImage;
    }
    const lower = name.toLowerCase();
    if (lower.includes('saffron') || lower.includes('mongra')) {
        return 'https://m.media-amazon.com/images/I/71ApPoHWHBL.jpg';
    }
    if (lower.includes('kesar')) {
        return 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('mango') || lower.includes('alphonso')) {
        return 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('apple')) {
        return 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('chai') || lower.includes('tea') || lower.includes('pekoe')) {
        return 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('coffee') || lower.includes('arabica')) {
        return 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('ghee') || lower.includes('milk') || lower.includes('butter')) {
        return 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('honey')) {
        return 'https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('jaggery') || lower.includes('gur') || lower.includes('kakvi')) {
        return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('cardamom') || lower.includes('pepper') || lower.includes('spice') || lower.includes('clove') || lower.includes('turmeric') || lower.includes('masala')) {
        return 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=85';
    }
    if (lower.includes('rice') || lower.includes('flour') || lower.includes('jowar') || lower.includes('wheat') || lower.includes('grain')) {
        return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=85';
    }
    return 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=85';
}
function hasRealImage(url) {
    if (!url || !url.trim())
        return false;
    if (url.includes('photo-1553279768-865429fa0078'))
        return false;
    if (url.includes('placeholder'))
        return false;
    return true;
}
function getPlateColors(category, idx) {
    const furrow = `repeating-linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0px,
    rgba(255, 255, 255, 0.08) 2px,
    transparent 2px,
    transparent 8px
  )`;
    const colorMap = {
        Fruit: { bg: '#b37d2e', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        Spice: { bg: '#2b4f3b', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        Dairy: { bg: '#385f4c', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        Tea: { bg: '#17392d', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        Grain: { bg: '#946727', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        Sweet: { bg: '#a87428', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
        'Farm produce': { bg: '#335c40', text: '#ffffff', badgeBg: 'rgba(0, 0, 0, 0.22)' },
    };
    const base = colorMap[category] || colorMap['Farm produce'];
    return {
        bg: base.bg,
        textColor: base.text,
        badgeBg: base.badgeBg,
        furrow,
    };
}
function selectThreeDistinctFarmProducts(products) {
    const chosen = [];
    const seenFarms = new Set();
    for (const p of products) {
        if (p.featured && !seenFarms.has(p.farm.slug)) {
            seenFarms.add(p.farm.slug);
            chosen.push(p);
            if (chosen.length === 3)
                return chosen;
        }
    }
    for (const p of products) {
        if (!seenFarms.has(p.farm.slug)) {
            seenFarms.add(p.farm.slug);
            chosen.push(p);
            if (chosen.length === 3)
                return chosen;
        }
    }
    for (const p of products) {
        if (!chosen.some((c) => c.id === p.id)) {
            chosen.push(p);
            if (chosen.length === 3)
                return chosen;
        }
    }
    return chosen;
}
function ProduceSection() {
    const t = (0, server_1.getTranslations)('home.produce');
    const allProducts = (0, queries_server_1.fetchServerProductsWithFarm)(20);
    const products = selectThreeDistinctFarmProducts(allProducts);
    const headingLines = t('heading').split('\n');
    return (h("section", { className: "section produce-section", id: "produce", style: { scrollMarginTop: '85px' } },
        h("div", { className: "section-heading" },
            h("div", null,
                h("p", { className: "section-kicker" }, t('kicker')),
                h("h2", null, headingLines.map((line, idx) => (h("span", { key: idx, style: { display: 'block' } }, line))))),
            h("p", { className: "heading-note" }, t('headingNote'))),
        h("div", { className: "produce-grid-vertical" }, products.map((item, idx) => {
            const category = getProductCategory(item.name);
            const categoryKey = ['Fruit', 'Spice', 'Dairy', 'Tea', 'Grain', 'Sweet'].includes(category)
                ? category
                : 'Farm produce';
            const translatedCategory = t(`categories.${categoryKey}`);
            const plate = getPlateColors(category, idx);
            const farmHref = `/farms/${item.farm.slug}`;
            const imageUrl = getProduceImage(item.name, item.image);
            return (h("article", { className: "produce-card-vertical", key: item.id },
                h("div", { style: {
                        height: '150px',
                        width: '100%',
                        position: 'relative',
                        overflow: 'hidden',
                        backgroundColor: plate.bg,
                    } },
                    h("img", { src: imageUrl, alt: item.name, style: {
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                        } }),
                    h("span", { style: {
                            position: 'absolute',
                            top: '12px',
                            left: '12px',
                            zIndex: 2,
                            fontSize: '10px',
                            fontWeight: 800,
                            letterSpacing: '1.2px',
                            textTransform: 'uppercase',
                            color: '#ffffff',
                            background: 'rgba(23, 57, 45, 0.88)',
                            padding: '3px 8px',
                            borderRadius: 0,
                            pointerEvents: 'none',
                        } }, translatedCategory)),
                h("div", { style: {
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        gap: '6px',
                        background: '#ffffff',
                    } },
                    h("h3", { style: {
                            margin: 0,
                            fontSize: '16px',
                            letterSpacing: '-0.3px',
                            color: 'var(--ink)',
                            fontWeight: 700,
                        } },
                        h(link_1.default, { href: farmHref, className: "produce-card-link" }, item.name)),
                    h("p", { style: {
                            margin: 0,
                            fontSize: '12px',
                            color: 'var(--muted)',
                            lineHeight: 1.4,
                        } },
                        item.unit ? `${item.unit} · ` : '',
                        item.detail),
                    h("p", { style: {
                            margin: '4px 0 0',
                            fontSize: '12px',
                            color: 'var(--forest)',
                            fontWeight: 600,
                        } }, t('fromFarm', { farm: item.farm.name || '', place: item.farm.place || '' })),
                    h("div", { style: {
                            marginTop: 'auto',
                            paddingTop: '16px',
                            borderTop: '1px solid var(--line)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        } },
                        h("strong", { style: { fontSize: '15px', color: 'var(--ink)' } }, (0, money_1.formatRupees)(item.pricePaise)),
                        h("span", { className: "text-btn", style: {
                                fontSize: '12px',
                                fontWeight: 700,
                                color: 'var(--forest)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                            } },
                            t('viewFarm'),
                            " ",
                            h(lucide_ui.ArrowRight, { size: 13 }))))));
        }))));
}
});
