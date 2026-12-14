define('components/FarmDayFlow', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmDayFlow = FarmDayFlow;
const ui = require('ui');
const i18n = require('translations');
const money_1 = require('lib/money');
const ACTIVITY_DESCRIPTIONS = {
    'Hurda roasting on open hearth': 'Gather around the open hearth to roast fresh winter tender jowar over hot embers.',
    'Morning rice paddy walk': 'Guided dawn walk along terraced bunds to inspect seasonal indigenous rice crops.',
    'Cow milking and shed tending': 'Learn traditional hand-milking routines and feed native Gir cattle with fresh fodder.',
    'Chutney grinding on sil-batta': 'Crush fresh coriander, roasted peanuts, garlic, and wild chilies on hand-carved black granite.',
    'Hammock reading under teakwood': 'Relax with gentle valley breezes under mature teak trees with estate well water.',
    'Alphonso harvest and plucking': 'Hand-pick GI-tagged Alphonso mangoes using traditional cushioned bamboo poles.',
    'Raw mango pickle workshop': 'Slice crisp green mangoes and hand-mix stone-ground mustard, fenugreek, and cold-pressed oil.',
    'Orchard trail and birdwatching': 'Wander quiet shaded orchard paths to spot Malabar hornbills and sunbirds.',
    'Konkani wood-fired fish curry': 'Cook fresh coastal river fish with kokum rind and freshly grated coconut over wood embers.',
    'Sunset tea atop the laterite ridge': 'Sip steaming Konkani lemon grass tea while dusk falls over the laterite hills.',
    'Desi cow butter churning': 'Churn fresh whole A2 milk curd using a wooden bilona to harvest rich white butter.',
    'Terraced vegetable weeding': 'Join family members in tending chemical-free heirloom hill vegetables on mountain terraces.',
    'Compost making and soil prep': 'Learn ancient Jeevamrutha preparation and vermicomposting for soil enrichment.',
    'Valley breeze meditation sit': 'Quiet guided breathwork sitting on stone ledges overlooking the misty Krishna valley.',
    'Chulha flatbread dinner circle': 'Bake hot bajra bhakri directly on earthen griddles over crackling cow dung hearths.',
    'Sugarcane harvesting and cutting': 'Cut thick mature sugarcane stalks in the field using traditional curved sickles.',
    'Kolhu bullock press demonstration': 'Watch traditional stone-and-wood cane crushing driven by sturdy indigenous bullocks.',
    'Warm gur tasting and ladle work': 'Skim boiling golden cane juice and taste fresh warm jaggery straight from giant boiling pans.',
    'Village tree shade resting': 'Rest on woven charpais under ancient banyan trees while sharing village folk stories.',
    'Table grape plucking and packing': 'Snip ripe golden Thompson grape bunches and pack in breathable wooden crates.',
    'Vineyard canopy pruning session': 'Learn delicate grapevine trellising and cane canopy pruning from master viticulturists.',
    'Sun-dried raisin sorting': 'Sort sun-cured sweet raisins on natural bamboo mats under the dry Deccan sun.',
    'Fresh juice pressing workshop': 'Cold-press hand-sorted vineyard grapes into thick unpasteurized sweet purple juice.',
    'Vine row twilight stroll': 'Stroll along sunset trellis rows with panoramic views of the Western Ghat ridgeline.',
    'Cardamom pod harvest at dawn': 'Gently pluck ripe green cardamom capsules nestled at the base of shade-grown plants.',
    'Black pepper vine hand-picking': 'Climb sturdy wooden ladders to hand-pick peppercorn spikes climbing silver oak trees.',
    'Kerala spice blend roasting': 'Dry-roast whole cloves, cinnamon bark, and nutmeg in cast-iron pans for curry masalas.',
    'Bamboo grove sound walk': 'Immerse in the natural creaking and wind songs of old-growth rainforest bamboo clumps.',
    'Ayurvedic herbal foot soak': 'Soak weary feet in warm copper basins steeped with garden tulsi, eucalyptus, and rock salt.',
    'Dawn tractor ride across fields': 'Ride an open tractor trailer into morning mist blanketed across bright yellow mustard fields.',
    'Mustard cutting and bundling': 'Harvest leafy tender mustard greens with hand sickles and tie into traditional burlap bundles.',
    'Saag making in earthenware handi': 'Slow-cook fresh sarson saag in clay pots on low chulha heat with stone-churned butter.',
    'Bhatti tandoor baking': 'Slap crisp corn flour makki rotis onto the white-hot inner clay walls of deep bhatti ovens.',
    'Charpai resting under neem tree': 'Unwind on woven rope cots under towering neem trees drinking buttermilk lassi.',
    'Apple harvesting and sorting': 'Climb wooden ladders to harvest crisp Royal Delicious apples into wicker baskets.',
    'Raw apple cider vinegar pressing': 'Crush orchard windfall apples in a heritage press to begin natural wild fermentation.',
    'Cedar forest trail and birding': 'Hike through deodar pine groves listening for Himalayan monal and crested serpent eagles.',
    'Chulha siddu making with walnut chutney': 'Steam traditional stuffed wheat siddu dumplings served with stone-crushed walnut paste.',
    'Pine deck mountain meditation': 'Sit on elevated timber platforms facing snow-capped peaks of the Greater Himalayas.',
    'Saffron flower harvesting at sunrise': 'Walk purple karewa plateaus at dawn plucking Crocus flowers before the morning sun opens them.',
    'Kahwa brewing on brass samovar': 'Brew spiced green tea with saffron stigmas, crushed cardamom, and slivered almonds.',
    'Walnut de-husking and sun drying': 'Crack green walnut husks and spread thin-shelled kagzi nuts across courtyard sun mats.',
    'Chinar shade garden contemplation': 'Sit beneath 300-year-old royal Chinar trees listening to nearby Jhelum river breezes.',
    'Wazwan haak-saag cooking class': 'Prepare traditional Kashmiri collard greens simmered gently with whole Kashmiri chilies.',
    'Two leaves and a bud tea plucking': 'Learn the rhythmic two-leaves-and-a-bud pluck alongside experienced tea artisans.',
    'Orthodox tea rolling and tasting': 'Hand-roll oxidized tea leaves and cup single-estate golden tippied Orange Pekoe.',
    'Riverbank bamboo weaving session': 'Weave indigenous Assam river baskets with split bamboo strips by the Brahmaputra.',
    'Assamese pitika and fish curry hearth feast': 'Taste wood-smoked mashed potato pitika and fresh river fish sour curry.',
    'Dawn wetland bird trail': 'Spot migratory pelicans and whistling teals along misty riverbank water meadows.',
    'Arabica coffee berry harvest': 'Hand-select crimson ripe coffee cherries along shaded multi-crop hillside rows.',
    'Estate roast and cupping masterclass': 'Roast raw green coffee beans and cup different roast profiles with estate growers.',
    'Pepper and cardamom canopy trail': 'Inspect wild pepper vines winding up tall shade trees in the moist Western Ghats.',
    'Kodava kachampuli curry cooking': 'Cook heritage Kodava vegetable or mushroom curry with tart wild black kachampuli vinegar.',
    'Rainforest stream sit and hammock nap': 'Recline in verandas listening to babbling forest springs and cicada chorus.',
    'Gir Kesar mango plucking in orchard': 'Harvest sweet fragrant Gir Kesar mangoes directly from naturally irrigated orchards.',
    'Gir cow feeding and dung cake making': 'Feed holy Gir cows fresh grass and shape traditional organic manure cakes for fuel.',
    'Bajra rotla on earthen tavdi': 'Pound thick pearl millet flatbreads by hand and cook over red step-well firewood.',
    'Step-well heritage walk': 'Explore 400-year-old stone step-wells that have sustained local agriculture for centuries.',
    'Night orchard stargazing': 'Lie under unpolluted Saurashtra night skies listening for distant Asiatic lion roars.',
};
function formatKindTag(kind) {
    if (!kind)
        return 'Farming';
    const lower = kind.toLowerCase();
    if (lower.includes('culinary') || lower.includes('food') || lower.includes('cook'))
        return 'Culinary';
    if (lower.includes('relax') || lower.includes('wellness') || lower.includes('rest'))
        return 'Relaxation';
    return 'Farming';
}
function FarmDayFlow({ farm, activities }) {
    const currentMonth = new Date().getMonth();
    const raw = farm.raw || {};
    const { activitiesByDay, days } = (0, ui.useMemo)(() => {
        if (!activities || activities.length === 0) {
            return { activitiesByDay: {}, days: [] };
        }
        const total = activities.length;
        const hasOvernightStay = (farm.sleeps || 0) > 0 || (farm.pricePaise || 0) > 0;
        const processed = activities.map((act, idx) => {
            let dayNumber = 1;
            if (typeof act.day_number === 'number' && act.day_number > 0) {
                dayNumber = act.day_number;
            }
            else if (total >= 4 && hasOvernightStay) {
                dayNumber = idx < Math.ceil(total * 0.6) ? 1 : 2;
            }
            let startTime = act.start_time;
            if (!startTime) {
                const hint = (act.sort_hint || '').toLowerCase();
                if (dayNumber === 1) {
                    if (hint === 'morning')
                        startTime = idx === 0 ? '10:00 AM' : '11:15 AM';
                    else if (hint === 'midday')
                        startTime = '12:45 PM';
                    else if (hint === 'afternoon')
                        startTime = '03:15 PM';
                    else if (hint === 'evening')
                        startTime = '05:30 PM';
                    else {
                        const seq = ['10:00 AM', '12:30 PM', '03:15 PM', '05:30 PM'];
                        startTime = seq[idx % seq.length];
                    }
                }
                else {
                    if (hint === 'morning')
                        startTime = '07:30 AM';
                    else if (hint === 'midday')
                        startTime = '09:30 AM';
                    else
                        startTime = '08:30 AM';
                }
            }
            const sortOrder = typeof act.sort_order === 'number' ? act.sort_order : idx;
            const bestMonths = act.best_months || [];
            const isSeasonal = bestMonths.length > 0 && !bestMonths.includes(currentMonth);
            const desc = act.description ||
                ACTIVITY_DESCRIPTIONS[act.name] ||
                `Hands-on ${act.kind || 'farming'} experience guided by your host in the ${act.sort_hint || 'day'}.`;
            return {
                id: act.id,
                name: act.name,
                kind: formatKindTag(act.kind),
                duration_min: act.duration_min || 60,
                best_months: bestMonths,
                day_number: dayNumber,
                start_time: startTime,
                sort_order: sortOrder,
                description: desc,
                price_paise: act.price_paise || 0,
                isSeasonal,
            };
        });
        processed.sort((a, b) => {
            if (a.day_number !== b.day_number)
                return a.day_number - b.day_number;
            if (a.start_time !== b.start_time)
                return a.start_time.localeCompare(b.start_time);
            return a.sort_order - b.sort_order;
        });
        const grouped = {};
        for (const item of processed) {
            if (!grouped[item.day_number]) {
                grouped[item.day_number] = [];
            }
            grouped[item.day_number].push(item);
        }
        const availableDays = Object.keys(grouped)
            .map(Number)
            .sort((a, b) => a - b);
        return { activitiesByDay: grouped, days: availableDays };
    }, [activities, farm, currentMonth]);
    const [selectedDay, setSelectedDay] = (0, ui.useState)(1);
    const t = (0, i18n.useTranslations)('farmDetail.itinerary');
    const locale = (0, i18n.useLocale)();
    if (!activities || activities.length === 0 || days.length === 0) {
        return null;
    }
    const activeDayActivities = activitiesByDay[selectedDay] || activitiesByDay[days[0]] || [];
    const dayVisitStart = raw.day_visit_start ? raw.day_visit_start.slice(0, 5) : '09:30 AM';
    const dayVisitEnd = raw.day_visit_end ? raw.day_visit_end.slice(0, 5) : '05:00 PM';
    const overnightCheckIn = '12:00 PM';
    const overnightCheckOut = '11:00 AM';
    const isFirstDay = selectedDay === days[0];
    const isLastDay = selectedDay === days[days.length - 1];
    const arriveTime = isFirstDay
        ? (raw.allows_day_visit ? dayVisitStart : overnightCheckIn)
        : '07:00 AM';
    const departTime = isLastDay
        ? (raw.allows_day_visit && days.length === 1 ? dayVisitEnd : overnightCheckOut)
        : '08:30 PM';
    return (h("section", { className: "farm-flow-section", "aria-label": "A day at the farm" },
        h("div", { style: { marginBottom: '16px' } },
            h("p", { className: "section-kicker", style: { margin: '0 0 4px' } }, t('kicker')),
            h("h2", { style: { fontSize: '22px', letterSpacing: '-0.5px', margin: 0, color: 'var(--ink)' } }, t('heading'))),
        days.length > 1 && (h("div", { className: "farm-flow-tabs", role: "tablist" }, days.map((dayNum) => {
            const isActive = selectedDay === dayNum;
            return (h("button", { key: dayNum, type: "button", role: "tab", "aria-selected": isActive, onClick: () => setSelectedDay(dayNum), className: `farm-flow-tab-btn ${isActive ? 'is-active' : ''}` }, t('dayTab', { day: dayNum })));
        }))),
        h("div", { className: "farm-flow-timeline" },
            h("div", { className: "farm-flow-spine", "aria-hidden": "true" }),
            h("div", { className: "farm-flow-node-wrap" },
                h("div", { className: "farm-flow-marker is-forest-filled", "aria-hidden": "true" }),
                h("div", { className: "farm-flow-card" },
                    h("div", { className: "farm-flow-card-head" },
                        h("span", { className: "farm-flow-time" }, arriveTime)),
                    h("div", { className: "farm-flow-title-row" },
                        h("h3", { className: "farm-flow-title" }, t('arrive')),
                        h("span", { className: "farm-flow-duration" }, isFirstDay ? 'Check-in & welcome' : 'Morning dawn start')),
                    h("p", { className: "farm-flow-desc" }, isFirstDay
                        ? 'Meet your host family, settle in with authentic farm refreshments, and receive a short property orientation.'
                        : 'Wake up to crisp rural birdsong and hot wood-fired tea or fresh estate milk on the veranda.')),
                h("div", { className: "farm-flow-chevron", "aria-hidden": "true" },
                    h("svg", { width: "10", height: "7", viewBox: "0 0 10 7", fill: "none" },
                        h("path", { d: "M1.5 1.5L5 5L8.5 1.5", stroke: "var(--forest)", strokeWidth: "1.75", strokeLinecap: "square", strokeLinejoin: "miter" })))),
            activeDayActivities.map((act) => {
                return (h("div", { className: "farm-flow-node-wrap", key: act.id },
                    h("div", { className: `farm-flow-marker ${act.isSeasonal ? 'is-seasonal' : 'is-activity'}`, "aria-hidden": "true" }),
                    h("div", { className: `farm-flow-card ${act.isSeasonal ? 'is-seasonal' : ''}` },
                        h("div", { className: "farm-flow-card-head" },
                            h("span", { className: "farm-flow-time" }, act.start_time),
                            h("div", { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                                act.isSeasonal && (h("span", { className: "farm-flow-seasonal-tag" }, t('seasonal'))),
                                h("span", { className: "farm-flow-kind-tag" }, act.kind),
                                act.price_paise > 0 && (h("span", { className: "farm-flow-price" }, (0, money_1.formatRupees)(act.price_paise, locale))))),
                        h("div", { className: "farm-flow-title-row" },
                            h("h3", { className: "farm-flow-title" }, act.name),
                            h("span", { className: "farm-flow-duration" }, t('mins', { count: act.duration_min }))),
                        h("p", { className: "farm-flow-desc" }, act.description)),
                    h("div", { className: "farm-flow-chevron", "aria-hidden": "true" },
                        h("svg", { width: "10", height: "7", viewBox: "0 0 10 7", fill: "none" },
                            h("path", { d: "M1.5 1.5L5 5L8.5 1.5", stroke: "var(--forest)", strokeWidth: "1.75", strokeLinecap: "square", strokeLinejoin: "miter" })))));
            }),
            h("div", { className: "farm-flow-node-wrap" },
                h("div", { className: "farm-flow-marker is-forest-filled", "aria-hidden": "true" }),
                h("div", { className: "farm-flow-card" },
                    h("div", { className: "farm-flow-card-head" },
                        h("span", { className: "farm-flow-time" }, departTime)),
                    h("div", { className: "farm-flow-title-row" },
                        h("h3", { className: "farm-flow-title" }, t('depart')),
                        h("span", { className: "farm-flow-duration" }, isLastDay ? 'Farewell & checkout' : 'Day 1 departure')),
                    h("p", { className: "farm-flow-desc" }, "Collect your reserved artisanal farm produce, exchange warm farewells with host family, and conclude your stay."))))));
}
});
