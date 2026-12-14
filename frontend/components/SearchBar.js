define('components/SearchBar', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchBar = SearchBar;
const ui = require('ui');
const navigation_1 = require('navigation');
const i18n = require('translations');
const lucide_ui = require('icons');
const POPULAR_DESTINATIONS = [
    { region: 'Himachal Pradesh', place: 'Kotgarh, Shimla', tag: 'Apples & Cider' },
    { region: 'Kashmir', place: 'Pampore', tag: 'Saffron & Walnuts' },
    { region: 'Assam', place: 'Tezpur', tag: 'Orthodox Tea' },
    { region: 'Karnataka', place: 'Coorg, Madikeri', tag: 'Coffee & Spices' },
    { region: 'Maharashtra', place: 'Ratnagiri & Nashik', tag: 'Mango & Grapes' },
    { region: 'Kerala', place: 'Wayanad', tag: 'Spice Plantations' },
    { region: 'Punjab', place: 'Amritsar', tag: 'Mustard & Wheat' },
    { region: 'Rajasthan', place: 'Pushkar', tag: 'Damask Roses & Millet' },
    { region: 'Gujarat', place: 'Talala Gir', tag: 'Kesar Mango & Dairy' },
    { region: 'Uttarakhand', place: 'Mukteshwar', tag: 'Himalayan Apricots' },
    { region: 'Tamil Nadu', place: 'Coonoor, Nilgiris', tag: 'Frost Tea & Herbs' },
    { region: 'West Bengal', place: 'Darjeeling, Kurseong', tag: 'First Flush Tea' },
];
const MONTHS = [
    { name: 'January', short: 'Jan', key: 'jan', season: 'Hurda & Mustard' },
    { name: 'February', short: 'Feb', key: 'feb', season: 'Grapes & Spices' },
    { name: 'March', short: 'Mar', key: 'mar', season: 'First Flush Tea' },
    { name: 'April', short: 'Apr', key: 'apr', season: 'Alphonso Mango' },
    { name: 'May', short: 'May', key: 'may', season: 'Kesar Mango & Apricot' },
    { name: 'June', short: 'Jun', key: 'jun', season: 'Monsoon Paddy' },
    { name: 'July', short: 'Jul', key: 'jul', season: 'Rainforest Greens' },
    { name: 'August', short: 'Aug', key: 'aug', season: 'Highland Apples' },
    { name: 'September', short: 'Sep', key: 'sep', season: 'Wheat & Walnuts' },
    { name: 'October', short: 'Oct', key: 'oct', season: 'Saffron & Coffee' },
    { name: 'November', short: 'Nov', key: 'nov', season: 'Winter Jowar' },
    { name: 'December', short: 'Dec', key: 'dec', season: 'Frost Tea & Berries' },
];
const SEASONS = [
    { key: 'spring', month: 'March' },
    { key: 'summer', month: 'May' },
    { key: 'monsoon', month: 'July' },
    { key: 'autumn', month: 'October' },
    { key: 'winter', month: 'January' },
];
const EXPERIENCES = [
    {
        value: 'farm stay',
        label: 'Farm stay',
        category: 'STAY',
        desc: 'Overnight rural living, farm-fresh family meals & harvest walks',
    },
    {
        value: 'apple orchard',
        label: 'Apple orchard',
        category: 'ORCHARD',
        desc: 'Himalayan tree harvest, cider pressing & deodar cedar trails',
    },
    {
        value: 'saffron',
        label: 'Saffron fields',
        category: 'HARVEST',
        desc: 'Sunrise purple blossom plucking & brass samovar saffron kahwa',
    },
    {
        value: 'tea plantation',
        label: 'Tea plantation',
        category: 'PLANTATION',
        desc: 'Orthodox leaf plucking, tea tasting & heritage colonial bungalows',
    },
    {
        value: 'coffee estate',
        label: 'Coffee estate',
        category: 'PLANTATION',
        desc: 'Shade-grown Arabica berry picking, cupping & rainforest walks',
    },
    {
        value: 'fruit picking',
        label: 'Fruit picking',
        category: 'ORCHARD',
        desc: 'Hand-pick GI Alphonso, Gir Kesar mangoes & Himalayan apricots',
    },
    {
        value: 'spice plantation',
        label: 'Spice plantation',
        category: 'NATURE',
        desc: 'Green cardamom, black pepper vines & ayurvedic aroma trails',
    },
    {
        value: 'hurda',
        label: 'Hurda party',
        category: 'CULINARY',
        desc: 'Tender winter jowar roasted on earthen hearths with spicy chutney',
    },
    {
        value: 'jaggery',
        label: 'Jaggery making',
        category: 'CULINARY',
        desc: 'Sugarcane crush, traditional bullock Kolhu & warm fresh gur',
    },
    {
        value: 'vineyard',
        label: 'Vineyard stay',
        category: 'ORCHARD',
        desc: 'Table grape harvest, canopy pruning & sunset valley walks',
    },
    {
        value: 'mustard harvest',
        label: 'Mustard harvest',
        category: 'FARMING',
        desc: 'Golden yellow fields, morning tractor rides & wood-fired saag',
    },
    {
        value: 'cattle tending',
        label: 'Cattle tending',
        category: 'FARMING',
        desc: 'Desi Gir cow shed care, fresh milk & cultured bilona ghee',
    },
];
function SearchBar() {
    const t = (0, i18n.useTranslations)('search');
    const router = (0, navigation_1.useRouter)();
    const [whereValue, setWhereValue] = (0, ui.useState)('');
    const [whenValue, setWhenValue] = (0, ui.useState)('');
    const [experienceValue, setExperienceValue] = (0, ui.useState)('');
    const [whereOpen, setWhereOpen] = (0, ui.useState)(false);
    const [whenOpen, setWhenOpen] = (0, ui.useState)(false);
    const [experienceOpen, setExperienceOpen] = (0, ui.useState)(false);
    const [whenMode, setWhenMode] = (0, ui.useState)('month');
    const [customDate, setCustomDate] = (0, ui.useState)('');
    const whereRef = (0, ui.useRef)(null);
    const whenRef = (0, ui.useRef)(null);
    const experienceRef = (0, ui.useRef)(null);
    const currentMonthIdx = new Date().getMonth();
    const todayIso = new Date().toISOString().split('T')[0];
    (0, ui.useEffect)(() => {
        function handleClickOutside(e) {
            if (whereRef.current && !whereRef.current.contains(e.target)) {
                setWhereOpen(false);
            }
            if (whenRef.current && !whenRef.current.contains(e.target)) {
                setWhenOpen(false);
            }
            if (experienceRef.current && !experienceRef.current.contains(e.target)) {
                setExperienceOpen(false);
            }
        }
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                setWhereOpen(false);
                setWhenOpen(false);
                setExperienceOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);
    const selectQuickDay = (daysFromNow) => {
        const d = new Date();
        d.setDate(d.getDate() + daysFromNow);
        const monthShort = d.toLocaleString('en-US', { month: 'short' });
        const day = d.getDate();
        const year = d.getFullYear();
        const formatted = `${monthShort} ${day}, ${year}`;
        setWhenValue(formatted);
        setCustomDate(d.toISOString().split('T')[0]);
        setWhenOpen(false);
    };
    const selectNextWeekend = () => {
        const d = new Date();
        const dayOfWeek = d.getDay();
        const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
        d.setDate(d.getDate() + daysUntilSaturday);
        const monthShort = d.toLocaleString('en-US', { month: 'short' });
        const day = d.getDate();
        const year = d.getFullYear();
        const formatted = `${monthShort} ${day}, ${year}`;
        setWhenValue(formatted);
        setCustomDate(d.toISOString().split('T')[0]);
        setWhenOpen(false);
    };
    const applyCustomDate = (isoDate) => {
        if (!isoDate)
            return;
        const [year, month, day] = isoDate.split('-').map(Number);
        const d = new Date(year, month - 1, day);
        const monthShort = d.toLocaleString('en-US', { month: 'short' });
        const formatted = `${monthShort} ${day}, ${year}`;
        setWhenValue(formatted);
        setWhenOpen(false);
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        setWhereOpen(false);
        setWhenOpen(false);
        setExperienceOpen(false);
        const params = new URLSearchParams();
        if (whereValue.trim())
            params.set('where', whereValue.trim());
        if (whenValue.trim())
            params.set('when', whenValue.trim());
        if (experienceValue.trim())
            params.set('experience', experienceValue.trim());
        const queryString = params.toString();
        router.push(queryString ? `/explore?${queryString}` : '/explore');
    };
    const filteredExperiences = experienceValue.trim()
        ? EXPERIENCES.filter((exp) => exp.label.toLowerCase().includes(experienceValue.toLowerCase()) ||
            exp.value.toLowerCase().includes(experienceValue.toLowerCase()) ||
            exp.desc.toLowerCase().includes(experienceValue.toLowerCase()) ||
            exp.category.toLowerCase().includes(experienceValue.toLowerCase()))
        : EXPERIENCES;
    return (h("div", { className: "search-wrap", style: { position: 'relative', zIndex: 40 } },
        h("form", { className: "search-bar", onSubmit: handleSubmit },
            h("label", { ref: whereRef, style: { position: 'relative', cursor: 'pointer' }, onClick: () => {
                    setWhereOpen((prev) => !prev);
                    setWhenOpen(false);
                    setExperienceOpen(false);
                } },
                h(lucide_ui.MapPin, { size: 18 }),
                h("span", null, t('whereLabel')),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '4px' } },
                    h("input", { name: "where", placeholder: t('wherePlaceholder'), value: whereValue, onChange: (e) => {
                            setWhereValue(e.target.value);
                            setWhereOpen(true);
                        }, onFocus: () => {
                            setWhereOpen(true);
                            setWhenOpen(false);
                            setExperienceOpen(false);
                        }, onClick: (e) => {
                            e.stopPropagation();
                            setWhereOpen(true);
                        }, autoComplete: "off" }),
                    whereValue && (h("button", { type: "button", onClick: (e) => {
                            e.stopPropagation();
                            setWhereValue('');
                        }, style: {
                            background: 'none',
                            border: 'none',
                            padding: '2px',
                            color: 'var(--muted)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                        }, "aria-label": t('clearDestination') },
                        h(lucide_ui.X, { size: 14 })))),
                whereOpen && (h("div", { style: {
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: 0,
                        width: 'min(380px, 92vw)',
                        maxHeight: '360px',
                        overflowY: 'auto',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        boxShadow: '0 16px 36px rgba(16, 54, 39, 0.16)',
                        padding: '14px',
                        zIndex: 100,
                        cursor: 'default',
                    }, onMouseDown: (e) => e.stopPropagation(), onClick: (e) => e.stopPropagation() },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingBottom: '8px',
                            marginBottom: '10px',
                            borderBottom: '1px solid var(--line)',
                        } },
                        h("span", { style: {
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.8px',
                                color: 'var(--forest)',
                            } }, t('regionsHeader')),
                        h("button", { type: "button", onClick: () => {
                                setWhereValue('');
                                setWhereOpen(false);
                            }, style: {
                                background: 'none',
                                border: 'none',
                                fontSize: '11px',
                                color: 'var(--muted)',
                                cursor: 'pointer',
                                fontWeight: 600,
                            } }, t('anyRegion'))),
                    h("div", { style: {
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                            gap: '8px',
                        } }, POPULAR_DESTINATIONS.map((dest) => (h("button", { key: dest.region, type: "button", onClick: () => {
                            setWhereValue(dest.region);
                            setWhereOpen(false);
                        }, style: {
                            textAlign: 'left',
                            padding: '8px 10px',
                            background: whereValue.toLowerCase() === dest.region.toLowerCase()
                                ? 'var(--mint)'
                                : '#fafbf9',
                            border: '1px solid var(--line)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            transition: 'all 0.15s ease',
                        }, onMouseEnter: (e) => {
                            e.currentTarget.style.borderColor = 'var(--forest)';
                            e.currentTarget.style.background = '#f2f7f0';
                        }, onMouseLeave: (e) => {
                            e.currentTarget.style.borderColor = 'var(--line)';
                            e.currentTarget.style.background =
                                whereValue.toLowerCase() === dest.region.toLowerCase()
                                    ? 'var(--mint)'
                                    : '#fafbf9';
                        } },
                        h("span", { style: {
                                fontSize: '12px',
                                fontWeight: 700,
                                color: 'var(--ink)',
                            } }, dest.region),
                        h("span", { style: { fontSize: '10px', color: 'var(--muted)' } }, dest.place),
                        h("span", { style: {
                                fontSize: '9px',
                                color: 'var(--forest)',
                                fontWeight: 600,
                                marginTop: '2px',
                            } }, dest.tag)))))))),
            h("label", { ref: whenRef, style: { position: 'relative', cursor: 'pointer' }, onClick: () => {
                    setWhenOpen((prev) => !prev);
                    setWhereOpen(false);
                    setExperienceOpen(false);
                } },
                h(lucide_ui.CalendarDays, { size: 18 }),
                h("span", null, t('whenLabel')),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '4px' } },
                    h("input", { name: "when", placeholder: t('whenPlaceholder'), value: whenValue, onChange: (e) => {
                            setWhenValue(e.target.value);
                            setWhenOpen(true);
                        }, onFocus: () => {
                            setWhenOpen(true);
                            setWhereOpen(false);
                            setExperienceOpen(false);
                        }, onClick: (e) => {
                            e.stopPropagation();
                            setWhenOpen(true);
                        }, autoComplete: "off" }),
                    whenValue && (h("button", { type: "button", onClick: (e) => {
                            e.stopPropagation();
                            setWhenValue('');
                        }, style: {
                            background: 'none',
                            border: 'none',
                            padding: '2px',
                            color: 'var(--muted)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                        }, "aria-label": t('clearDate') },
                        h(lucide_ui.X, { size: 14 })))),
                whenOpen && (h("div", { style: {
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: 0,
                        width: 'min(380px, 92vw)',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        boxShadow: '0 16px 36px rgba(16, 54, 39, 0.16)',
                        padding: '14px',
                        zIndex: 100,
                        cursor: 'default',
                    }, onMouseDown: (e) => e.stopPropagation(), onClick: (e) => e.stopPropagation() },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingBottom: '8px',
                            marginBottom: '10px',
                            borderBottom: '1px solid var(--line)',
                        } },
                        h("div", { style: { display: 'flex', gap: '6px' } },
                            h("button", { type: "button", onClick: () => setWhenMode('month'), style: {
                                    padding: '4px 8px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    background: whenMode === 'month' ? 'var(--forest)' : '#f2f6f1',
                                    color: whenMode === 'month' ? '#ffffff' : 'var(--muted)',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                } }, t('monthModeTab')),
                            h("button", { type: "button", onClick: () => setWhenMode('date'), style: {
                                    padding: '4px 8px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    background: whenMode === 'date' ? 'var(--forest)' : '#f2f6f1',
                                    color: whenMode === 'date' ? '#ffffff' : 'var(--muted)',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                } }, t('dateModeTab'))),
                        h("button", { type: "button", onClick: () => {
                                setWhenValue('');
                                setCustomDate('');
                                setWhenOpen(false);
                            }, style: {
                                background: 'none',
                                border: 'none',
                                fontSize: '11px',
                                color: 'var(--muted)',
                                cursor: 'pointer',
                                fontWeight: 600,
                            } }, t('anyTime'))),
                    whenMode === 'month' && (h(Fragment, null,
                        h("div", { style: { marginBottom: '12px' } },
                            h("span", { style: {
                                    fontSize: '10px',
                                    color: 'var(--muted)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    display: 'block',
                                    marginBottom: '6px',
                                    fontWeight: 600,
                                } }, t('bySeason')),
                            h("div", { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }, SEASONS.map((s) => (h("button", { key: s.key, type: "button", onClick: () => {
                                    setWhenValue(s.month);
                                    setWhenOpen(false);
                                }, style: {
                                    padding: '5px 8px',
                                    fontSize: '11px',
                                    background: whenValue.toLowerCase() === s.month.toLowerCase()
                                        ? 'var(--forest)'
                                        : '#f2f6f1',
                                    color: whenValue.toLowerCase() === s.month.toLowerCase()
                                        ? '#ffffff'
                                        : 'var(--ink)',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                } }, t(`seasons.${s.key}`)))))),
                        h("div", null,
                            h("span", { style: {
                                    fontSize: '10px',
                                    color: 'var(--muted)',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    display: 'block',
                                    marginBottom: '6px',
                                    fontWeight: 600,
                                } }, t('calendarHeader')),
                            h("div", { style: {
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(3, 1fr)',
                                    gap: '6px',
                                } }, MONTHS.map((m, idx) => {
                                const isSelected = whenValue.toLowerCase().startsWith(m.short.toLowerCase());
                                const isCurrent = idx === currentMonthIdx;
                                return (h("button", { key: m.name, type: "button", onClick: () => {
                                        setWhenValue(m.name);
                                        setWhenOpen(false);
                                    }, style: {
                                        padding: '8px 6px',
                                        textAlign: 'center',
                                        background: isSelected
                                            ? 'var(--forest)'
                                            : isCurrent
                                                ? 'var(--mint)'
                                                : '#ffffff',
                                        color: isSelected ? '#ffffff' : 'var(--ink)',
                                        border: isCurrent
                                            ? '1px solid var(--forest)'
                                            : '1px solid var(--line)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '2px',
                                        transition: 'all 0.15s ease',
                                    } },
                                    h("span", { style: { fontSize: '12px', fontWeight: 700 } },
                                        t(`months.${m.key}`),
                                        isCurrent && (h("span", { style: {
                                                display: 'inline-block',
                                                width: '5px',
                                                height: '5px',
                                                borderRadius: '50%',
                                                background: isSelected ? '#ffffff' : '#c78137',
                                                marginLeft: '4px',
                                                verticalAlign: 'middle',
                                            } }))),
                                    h("span", { style: {
                                            fontSize: '9px',
                                            color: isSelected ? '#e8f2e5' : 'var(--muted)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            maxWidth: '95px',
                                        } }, m.season)));
                            }))))),
                    whenMode === 'date' && (h("div", null,
                        h("span", { style: {
                                fontSize: '10px',
                                color: 'var(--muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: 600,
                            } }, t('quickDays')),
                        h("div", { style: { display: 'flex', gap: '8px', marginBottom: '16px' } },
                            h("button", { type: "button", onClick: () => selectQuickDay(1), style: {
                                    flex: 1,
                                    padding: '8px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    background: '#f2f6f1',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                } }, t('tomorrow')),
                            h("button", { type: "button", onClick: () => selectNextWeekend(), style: {
                                    flex: 1,
                                    padding: '8px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    background: '#f2f6f1',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                } }, t('thisWeekend')),
                            h("button", { type: "button", onClick: () => selectQuickDay(7), style: {
                                    flex: 1,
                                    padding: '8px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    background: '#f2f6f1',
                                    border: '1px solid var(--line)',
                                    cursor: 'pointer',
                                } }, t('nextWeek'))),
                        h("span", { style: {
                                fontSize: '10px',
                                color: 'var(--muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                display: 'block',
                                marginBottom: '6px',
                                fontWeight: 600,
                            } }, t('chooseExactDate')),
                        h("div", { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                            h("input", { type: "date", min: todayIso, value: customDate, onChange: (e) => {
                                    setCustomDate(e.target.value);
                                    applyCustomDate(e.target.value);
                                }, style: {
                                    flex: 1,
                                    border: '1px solid var(--line)',
                                    padding: '9px 12px',
                                    fontSize: '13px',
                                    background: '#ffffff',
                                    color: 'var(--ink)',
                                    cursor: 'pointer',
                                } }))))))),
            h("label", { ref: experienceRef, style: { position: 'relative', cursor: 'pointer' }, onClick: () => {
                    setExperienceOpen((prev) => !prev);
                    setWhereOpen(false);
                    setWhenOpen(false);
                } },
                h(lucide_ui.Compass, { size: 18 }),
                h("span", null, t('experienceLabel')),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '4px' } },
                    h("input", { name: "experience", placeholder: t('experiencePlaceholder'), value: experienceValue, onChange: (e) => {
                            setExperienceValue(e.target.value);
                            setExperienceOpen(true);
                        }, onFocus: () => {
                            setExperienceOpen(true);
                            setWhereOpen(false);
                            setWhenOpen(false);
                        }, onClick: (e) => {
                            e.stopPropagation();
                            setExperienceOpen(true);
                        }, autoComplete: "off" }),
                    experienceValue && (h("button", { type: "button", onClick: (e) => {
                            e.stopPropagation();
                            setExperienceValue('');
                        }, style: {
                            background: 'none',
                            border: 'none',
                            padding: '2px',
                            color: 'var(--muted)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                        }, "aria-label": t('clearExperience') },
                        h(lucide_ui.X, { size: 14 }))),
                    h(lucide_ui.ChevronDown, { size: 15, style: {
                            color: 'var(--muted)',
                            transform: experienceOpen ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.2s ease',
                            flexShrink: 0,
                            pointerEvents: 'none',
                        } })),
                experienceOpen && (h("div", { style: {
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: 0,
                        width: 'min(410px, 92vw)',
                        maxHeight: '380px',
                        overflowY: 'auto',
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        boxShadow: '0 16px 36px rgba(16, 54, 39, 0.16)',
                        padding: '14px',
                        zIndex: 100,
                        cursor: 'default',
                    }, onMouseDown: (e) => e.stopPropagation(), onClick: (e) => e.stopPropagation() },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingBottom: '8px',
                            marginBottom: '10px',
                            borderBottom: '1px solid var(--line)',
                        } },
                        h("span", { style: {
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.8px',
                                color: 'var(--forest)',
                            } }, t('experiencesHeader')),
                        h("button", { type: "button", onClick: () => {
                                setExperienceValue('');
                                setExperienceOpen(false);
                            }, style: {
                                background: 'none',
                                border: 'none',
                                fontSize: '11px',
                                color: 'var(--muted)',
                                cursor: 'pointer',
                                fontWeight: 600,
                            } }, t('anyExperience'))),
                    h("div", { style: {
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                            gap: '8px',
                        } }, filteredExperiences.map((exp) => {
                        const isSelected = experienceValue.toLowerCase() === exp.label.toLowerCase() ||
                            experienceValue.toLowerCase() === exp.value.toLowerCase();
                        return (h("button", { key: exp.value, type: "button", onClick: () => {
                                setExperienceValue(exp.label);
                                setExperienceOpen(false);
                            }, style: {
                                textAlign: 'left',
                                padding: '8px 10px',
                                background: isSelected ? 'var(--mint)' : '#fafbf9',
                                border: isSelected
                                    ? '1px solid var(--forest)'
                                    : '1px solid var(--line)',
                                cursor: 'pointer',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '2px',
                                transition: 'all 0.15s ease',
                            }, onMouseEnter: (e) => {
                                if (!isSelected) {
                                    e.currentTarget.style.borderColor = 'var(--forest)';
                                    e.currentTarget.style.background = '#f2f7f0';
                                }
                            }, onMouseLeave: (e) => {
                                if (!isSelected) {
                                    e.currentTarget.style.borderColor = 'var(--line)';
                                    e.currentTarget.style.background = '#fafbf9';
                                }
                            } },
                            h("div", { style: {
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                } },
                                h("span", { style: {
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        color: 'var(--ink)',
                                    } }, exp.label),
                                h("span", { style: {
                                        fontSize: '9px',
                                        color: 'var(--forest)',
                                        fontWeight: 700,
                                        letterSpacing: '0.5px',
                                    } }, exp.category)),
                            h("span", { style: {
                                    fontSize: '10px',
                                    color: 'var(--muted)',
                                    lineHeight: 1.35,
                                    marginTop: '2px',
                                } }, exp.desc)));
                    })),
                    filteredExperiences.length === 0 && (h("div", { style: {
                            padding: '18px 10px',
                            textAlign: 'center',
                            color: 'var(--muted)',
                            fontSize: '12px',
                        } },
                        "No curated activity found for \"",
                        experienceValue,
                        "\"",
                        h("div", { style: {
                                fontSize: '11px',
                                color: 'var(--forest)',
                                fontWeight: 600,
                                marginTop: '4px',
                            } }, "Click \"Search farms\" to search all listings!")))))),
            h("button", { className: "search-btn", type: "submit" },
                h(lucide_ui.Search, { size: 19 }),
                h("span", null, t('submitBtn'))))));
}
});
