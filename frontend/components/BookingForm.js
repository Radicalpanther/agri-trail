define('components/BookingForm', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingForm = BookingForm;
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const i18n = require('translations');
const money_1 = require('lib/money');
const pricing_1 = require('lib/pricing');
const EcoScore_1 = require('components/EcoScore');
const VerifiedBadge_1 = require('components/VerifiedBadge');
const client_1 = require('lib/supabase/client');
const FarmImage_1 = require('components/FarmImage');
const TripMap = MapPreview;
function BookingForm({ farm, produce }) {
    const t = (0, i18n.useTranslations)('booking');
    const tFarm = (0, i18n.useTranslations)('farmDetail');
    const locale = (0, i18n.useLocale)();
    const raw = farm.raw || {};
    const dayRate = raw.day_visit_price_paise || farm.pricePaise;
    const overnightRate = farm.pricePaise;
    const [visitType, setVisitType] = (0, ui.useState)('day');
    const [fullName, setFullName] = (0, ui.useState)('');
    const [email, setEmail] = (0, ui.useState)('');
    const [phone, setPhone] = (0, ui.useState)('');
    const [whatsappOptIn, setWhatsappOptIn] = (0, ui.useState)(true);
    const [checkInDate, setCheckInDate] = (0, ui.useState)('');
    const [arrivalTime, setArrivalTime] = (0, ui.useState)(raw.day_visit_start ? raw.day_visit_start.slice(0, 5) : '09:30');
    const [nights, setNights] = (0, ui.useState)(1);
    const [guests, setGuests] = (0, ui.useState)(2);
    const [selectedAddOns, setSelectedAddOns] = (0, ui.useState)([]);
    const [productQuantities, setProductQuantities] = (0, ui.useState)({});
    const [showAllProduce, setShowAllProduce] = (0, ui.useState)(false);
    const [loading, setLoading] = (0, ui.useState)(false);
    const [sent, setSent] = (0, ui.useState)(false);
    const [bookingId, setBookingId] = (0, ui.useState)('');
    const [bookingStatus, setBookingStatus] = (0, ui.useState)('pending');
    const [errorMsg, setErrorMsg] = (0, ui.useState)(null);
    const [currentUserRole, setCurrentUserRole] = (0, ui.useState)(null);
    const [copiedRef, setCopiedRef] = (0, ui.useState)(false);
    (0, ui.useEffect)(() => {
        const supabase = (0, client_1.createClient)();
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (user) {
                try {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', user.id)
                        .maybeSingle();
                    setCurrentUserRole(profile?.role || user.user_metadata?.role || null);
                }
                catch {
                    setCurrentUserRole(user.user_metadata?.role || null);
                }
            }
        });
    }, []);
    const handleCopyRef = () => {
        if (!bookingId)
            return;
        navigator.clipboard.writeText(bookingId).then(() => {
            setCopiedRef(true);
            setTimeout(() => setCopiedRef(false), 2000);
        });
    };
    (0, ui.useEffect)(() => {
        if (!sent || !bookingId)
            return;
        const pollStatus = async () => {
            try {
                const res = await previewRequest(`/api/bookings/${bookingId}`, { cache: 'no-store' });
                if (res.ok) {
                    const data = await res.json();
                    if (data.booking?.status) {
                        setBookingStatus(data.booking.status);
                    }
                }
            }
            catch {
            }
        };
        const interval = setInterval(pollStatus, 20000);
        return () => clearInterval(interval);
    }, [sent, bookingId]);
    const toggleAddOn = (id) => {
        setSelectedAddOns((prev) => {
            const exists = prev.includes(id);
            if (exists) {
                return prev.filter((item) => item !== id);
            }
            else {
                if (!productQuantities[id]) {
                    setProductQuantities((q) => ({ ...q, [id]: 1 }));
                }
                return [...prev, id];
            }
        });
    };
    const updateProductQty = (id, delta, maxStock) => {
        setProductQuantities((prev) => {
            const current = prev[id] || 1;
            const next = Math.max(1, Math.min(maxStock, current + delta));
            return { ...prev, [id]: next };
        });
    };
    const activeRate = visitType === 'day' ? dayRate : overnightRate;
    const pricing = (0, ui.useMemo)(() => {
        const selectedProduce = produce.filter((p) => selectedAddOns.includes(p.id));
        const addOns = selectedProduce.map((p) => ({
            id: p.id,
            pricePaise: p.pricePaise,
            qty: productQuantities[p.id] || 1,
        }));
        return (0, pricing_1.calculateBookingPrice)({
            visitType,
            guests,
            nights,
            ratePerGuestPaise: activeRate,
            addOns,
        });
    }, [visitType, guests, nights, activeRate, produce, selectedAddOns, productQuantities]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        if (currentUserRole === 'farmer') {
            setErrorMsg(t('farmerBookingBlocked'));
            return;
        }
        if (!phone || phone.trim().length < 8) {
            setErrorMsg(t('errors.invalidPhone'));
            return;
        }
        if (!checkInDate) {
            setErrorMsg(t('errors.selectDate'));
            return;
        }
        setLoading(true);
        try {
            const productReservations = selectedAddOns.map((id) => ({
                id,
                qty: productQuantities[id] || 1,
            }));
            const response = await previewRequest('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    farmSlug: farm.slug,
                    visitType,
                    fullName,
                    email,
                    phone,
                    whatsappOptIn,
                    checkInDate,
                    arrivalTime: visitType === 'day' ? arrivalTime : undefined,
                    nights: visitType === 'overnight' ? nights : 1,
                    guests,
                    addOnIds: selectedAddOns,
                    products: productReservations,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setErrorMsg(data.error || t('errors.submitFailed'));
                return;
            }
            const bookedId = data.id || 'BK-CONFIRMED';
            setBookingId(bookedId);
            setBookingStatus(data.booking?.status || 'pending');
            setSent(true);
        }
        catch {
            setErrorMsg(t('errors.serverError'));
        }
        finally {
            setLoading(false);
        }
    };
    return (h(Fragment, null,
        h("div", { className: `booking-layout ${sent ? 'booking-confirmed' : ''}`, style: sent ? { position: 'static' } : undefined },
            h("div", { className: `booking-left-column ${sent ? 'order-2 lg:order-1' : 'order-1'} min-w-0 w-full` },
                h("div", { className: "booking-photo" },
                    h(FarmImage_1.FarmImage, { src: farm.image, alt: farm.name })),
                h("div", { className: "booking-copy" },
                    h("p", { className: "section-kicker" }, tFarm('ruralReset')),
                    h("div", { style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' } },
                        h("h1", { className: "text-[clamp(22px,5vw,40px)] font-bold text-[var(--ink)] m-0 leading-tight break-words [overflow-wrap:anywhere]" }, farm.name),
                        farm.verified && h(VerifiedBadge_1.VerifiedBadge, { size: "md" })),
                    h("p", { className: "muted" },
                        h(lucide_ui.MapPin, { size: 14 }),
                        " ",
                        farm.place,
                        " \u00B7",
                        ' ',
                        h(lucide_ui.Star, { size: 14, fill: "currentColor" }),
                        " ",
                        farm.rating,
                        " (",
                        tFarm('reviewsCount', { count: farm.reviews }),
                        ")"),
                    h("p", { className: "break-words [overflow-wrap:anywhere]" }, farm.description),
                    h("div", { className: "amenities" },
                        h("span", null,
                            h(lucide_ui.Leaf, { size: 16 }),
                            " ",
                            tFarm('amenities.organicMeals')),
                        h("span", null,
                            h(lucide_ui.Users, { size: 16 }),
                            " ",
                            tFarm('amenities.sleeps', { count: farm.sleeps })),
                        h("span", null,
                            h(lucide_ui.Clock3, { size: 16 }),
                            " ",
                            tFarm('amenities.flexibleCheckIn')),
                        raw.allows_day_visit && (h("span", null,
                            h(lucide_ui.Sun, { size: 16 }),
                            " ",
                            tFarm('amenities.dayVisitsAllowed')))))),
            h("div", { className: `booking-right-column ${sent ? 'order-1 lg:order-2' : 'order-2'} min-w-0 w-full` }, sent ? (h("div", { className: "booking-form booking-confirmed w-full max-w-full bg-white border border-[var(--line)] p-5 sm:p-7 shadow-xs box-border" },
                h("div", { className: "flex flex-col items-center gap-3 sm:gap-4 text-center w-full max-w-full" },
                    h("div", { className: "w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[var(--mint)] text-[var(--forest)] flex items-center justify-center shrink-0" },
                        h(lucide_ui.ShieldCheck, { className: "w-6 h-6 sm:w-7 sm:h-7" })),
                    h("h3", { className: "text-lg sm:text-xl font-bold text-[var(--ink)] m-0 leading-tight" }, t('confirmation.requestReceived')),
                    h("div", { className: "flex flex-col items-center gap-1 w-full max-w-full" },
                        h("span", { className: "text-[10.5px] uppercase tracking-wider font-semibold text-[var(--muted)]" }, t('confirmation.bookingRefLabel')),
                        h("div", { className: "flex items-center justify-center gap-2 max-w-full flex-wrap" },
                            h("code", { className: "font-mono text-xs sm:text-sm font-bold text-[var(--forest)] bg-[var(--cream)] px-2.5 py-1 rounded-xs border border-[var(--line)] break-all [overflow-wrap:anywhere] max-w-full" }, bookingId),
                            h("button", { type: "button", onClick: handleCopyRef, "aria-label": t('confirmation.copyRef'), className: "inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--forest)] bg-white border border-[var(--line)] px-2.5 py-1 min-h-[36px] transition-colors shrink-0 cursor-pointer" },
                                copiedRef ? h(lucide_ui.Check, { className: "w-3.5 h-3.5 text-[var(--forest)]" }) : h(lucide_ui.Copy, { className: "w-3.5 h-3.5" }),
                                h("span", null, copiedRef ? t('confirmation.copiedRef') : t('confirmation.copyRef'))))),
                    h("div", { className: "flex flex-col items-center gap-1.5 w-full" },
                        h("span", { className: `inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider border rounded-xs ${bookingStatus === 'confirmed'
                                ? 'bg-[#e4f0e1] text-[var(--forest)] border-[#c4dec0]'
                                : bookingStatus === 'declined'
                                    ? 'bg-[#f8d7da] text-[#842029] border-[#f5c2c7]'
                                    : 'bg-[#fff1dd] text-[#a86f27] border-[#ffe5c4]'}` },
                            h("span", { className: `w-2 h-2 rounded-full shrink-0 ${bookingStatus === 'confirmed'
                                    ? 'bg-[var(--forest)]'
                                    : bookingStatus === 'declined'
                                        ? 'bg-[#842029]'
                                        : 'bg-[#d9984a]'}` }),
                            t('confirmation.statusLabel', {
                                status: bookingStatus === 'confirmed'
                                    ? t('statuses.confirmed')
                                    : bookingStatus === 'declined'
                                        ? t('statuses.declined')
                                        : t('statuses.pending'),
                            })),
                        h("span", { className: "inline-flex items-center gap-1.5 text-[11px] text-[var(--muted)]" },
                            h(lucide_ui.Loader2, { className: "w-3 h-3 animate-spin text-[var(--muted)] shrink-0" }),
                            t('confirmation.autoRefresh'))),
                    h("p", { className: "text-xs sm:text-[13px] text-[#53685d] leading-relaxed max-w-md m-0" },
                        t('confirmation.requestSummary', {
                            visitType: visitType === 'day' ? t('visitTypes.day') : t('visitTypes.overnight'),
                            guests,
                            farmName: farm.name,
                        }),
                        phone ? ` ${t('confirmation.hostContactNote', { phone })}` : '',
                        ' ',
                        t('confirmation.noPaymentRequired'))))) : (h("form", { className: "booking-form", onSubmit: handleSubmit },
                h("div", { className: "form-header" },
                    h("div", null,
                        h("p", { className: "section-kicker" }, t('reserveStay')),
                        h("h2", null, t('makeItAVisit')),
                        pricing.discountPct > 0 && (h("span", { style: {
                                display: 'inline-block',
                                fontSize: '10px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '0.8px',
                                color: 'var(--leaf)',
                                marginTop: '4px',
                            } }, t('packageDiscount', { packageName: pricing.packageName, pct: pricing.discountPct })))),
                    h("div", { style: { textAlign: 'right' } }, pricing.discountPct > 0 ? (h("div", null,
                        h("del", { style: {
                                display: 'block',
                                color: 'var(--muted)',
                                fontSize: '12px',
                                textDecoration: 'line-through',
                            } }, (0, money_1.formatRupees)(activeRate, locale)),
                        h("strong", { style: { fontSize: '18px', color: 'var(--ink)' } }, (0, money_1.formatRupees)(pricing.effectiveRatePerGuestPaise, locale)),
                        h("small", { style: { display: 'block', fontSize: '10px', color: 'var(--muted)' } },
                            t('perGuest'),
                            " ",
                            visitType === 'overnight' ? t('perNight') : ''))) : (h("div", null,
                        h("strong", { style: { fontSize: '18px', color: 'var(--ink)' } }, (0, money_1.formatRupees)(activeRate, locale)),
                        h("small", { style: { display: 'block', fontSize: '10px', color: 'var(--muted)' } },
                            t('perGuest'),
                            " ",
                            visitType === 'overnight' ? t('perNight') : ''))))),
                errorMsg && (h("p", { style: {
                        color: 'var(--ink)',
                        background: 'var(--mint)',
                        padding: '8px 12px',
                        fontSize: '12px',
                        margin: '0 0 16px',
                        border: '1px solid var(--line)',
                    } }, errorMsg)),
                h("div", { style: {
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '8px',
                        marginBottom: '18px',
                    } },
                    h("button", { type: "button", onClick: () => changeView(()=>setVisitType('day')), style: {
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: visitType === 'day' ? 700 : 500,
                            border: '1px solid',
                            borderColor: visitType === 'day' ? 'var(--forest)' : 'var(--line)',
                            background: visitType === 'day' ? 'var(--forest)' : '#ffffff',
                            color: visitType === 'day' ? '#ffffff' : 'var(--ink)',
                            cursor: 'pointer',
                        } },
                        h(lucide_ui.Sun, { size: 15 }),
                        " ",
                        t('dayVisit')),
                    h("button", { type: "button", onClick: () => changeView(()=>setVisitType('overnight')), style: {
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: visitType === 'overnight' ? 700 : 500,
                            border: '1px solid',
                            borderColor: visitType === 'overnight' ? 'var(--forest)' : 'var(--line)',
                            background: visitType === 'overnight' ? 'var(--forest)' : '#ffffff',
                            color: visitType === 'overnight' ? '#ffffff' : 'var(--ink)',
                            cursor: 'pointer',
                        } }, t('overnightStay'))),
                h("div", { className: "form-grid" },
                    h("label", null,
                        t('yourName'),
                        h("input", { required: true, type: "text", placeholder: t('namePlaceholder'), value: fullName, onChange: (e) => setFullName(e.target.value) })),
                    h("label", null,
                        t('emailAddress'),
                        h("input", { required: true, type: "email", placeholder: t('emailPlaceholder'), value: email, onChange: (e) => setEmail(e.target.value) })),
                    h("label", null,
                        t('mobileNumber'),
                        h("input", { type: "tel", placeholder: t('mobilePlaceholder'), value: phone, onChange: (e) => setPhone(e.target.value) })),
                    h("label", null,
                        t('checkInDate'),
                        h("input", { required: true, type: "date", value: checkInDate, onChange: (e) => setCheckInDate(e.target.value) })),
                    visitType === 'day' ? (h("label", null,
                        t('arrivalTime'),
                        h("input", { type: "time", value: arrivalTime, onChange: (e) => setArrivalTime(e.target.value) }))) : (h("label", null,
                        t('nights'),
                        h("select", { value: nights, onChange: (e) => setNights(Number(e.target.value)) },
                            h("option", { value: 1 }, t('nightsCount', { count: 1 })),
                            h("option", { value: 2 }, t('nightsCount', { count: 2 })),
                            h("option", { value: 3 }, t('nightsCount', { count: 3 })),
                            h("option", { value: 4 }, t('nightsCount', { count: 4 })),
                            h("option", { value: 5 }, t('nightsCount', { count: 5 })),
                            h("option", { value: 7 }, t('nightsCount', { count: 7 }))))),
                    h("label", null,
                        t('guests'),
                        h("select", { value: guests, onChange: (e) => setGuests(Number(e.target.value)) },
                            h("option", { value: 1 }, t('guestsCount', { count: 1 })),
                            h("option", { value: 2 }, t('guestsCount', { count: 2 })),
                            h("option", { value: 3 }, t('guestsCount', { count: 3 })),
                            h("option", { value: 4 }, t('guestsCountWithPkg', { count: 4, pkg: t('familyPkg') })),
                            h("option", { value: 6 }, t('guestsCountWithPkg', { count: 6, pkg: t('familyPkg') })),
                            h("option", { value: 8 }, t('guestsCountWithPkg', { count: 8, pkg: t('familyPkg') })),
                            h("option", { value: 10 }, t('guestsCountWithPkg', { count: 10, pkg: t('groupPkg') })),
                            h("option", { value: 12 }, t('guestsCountWithPkg', { count: 12, pkg: t('groupPkg') })),
                            h("option", { value: 15 }, t('guestsCountWithPkg', { count: 15, pkg: t('groupPkg') }))))),
                produce.length > 0 && (h("div", { className: "add-ons", style: { marginTop: '24px', paddingTop: '18px', borderTop: '1px solid var(--line)' } },
                    h("div", { className: "add-on-heading", style: { marginBottom: '14px' } },
                        h("div", null,
                            h("p", { className: "section-kicker", style: { margin: '0 0 4px' } }, t('productsKicker')),
                            h("h3", { style: { margin: 0, fontSize: '15px' } }, t('optionalProducts'))),
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('payAtFarm'))),
                    h("div", { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, (showAllProduce ? produce : produce.slice(0, 6)).map((item) => {
                        const isSelected = selectedAddOns.includes(item.id);
                        const qty = productQuantities[item.id] || 1;
                        const maxStock = typeof item.stock === 'number' && item.stock > 0 ? item.stock : 20;
                        const lineTotal = item.pricePaise * qty;
                        return (h("div", { key: item.id, className: `booking-produce-item ${isSelected ? 'is-selected' : ''}` },
                            h("div", { style: {
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                } },
                                h("label", { style: {
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '10px',
                                        flex: 1,
                                        cursor: 'pointer',
                                        margin: 0,
                                    } },
                                    h("input", { type: "checkbox", checked: isSelected, onChange: () => toggleAddOn(item.id), style: {
                                            accentColor: 'var(--forest)',
                                            width: '16px',
                                            height: '16px',
                                            marginTop: '2px',
                                            cursor: 'pointer',
                                        } }),
                                    h("div", { style: { display: 'flex', flexDirection: 'column', gap: '2px' } },
                                        h("span", { style: { fontWeight: 700, fontSize: '13px', color: 'var(--ink)' } }, item.name),
                                        h("span", { style: { fontSize: '11px', color: 'var(--muted)', lineHeight: 1.4 } },
                                            item.unit ? `${item.unit} · ` : '',
                                            item.detail))),
                                h("div", { style: { fontWeight: 700, fontSize: '13px', color: 'var(--ink)', whiteSpace: 'nowrap' } }, (0, money_1.formatRupees)(item.pricePaise, locale))),
                            isSelected && (h("div", { style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginTop: '10px',
                                    paddingTop: '8px',
                                    borderTop: '1px solid #edf1eb',
                                    paddingLeft: '26px',
                                } },
                                h("div", { className: "booking-produce-stepper" },
                                    h("button", { type: "button", "aria-label": t('decreaseQty'), onClick: () => updateProductQty(item.id, -1, maxStock), disabled: qty <= 1 },
                                        h(lucide_ui.Minus, { size: 13 })),
                                    h("span", null, qty),
                                    h("button", { type: "button", "aria-label": t('increaseQty'), onClick: () => updateProductQty(item.id, 1, maxStock), disabled: qty >= maxStock },
                                        h(lucide_ui.Plus, { size: 13 }))),
                                h("div", { style: { fontSize: '11.5px', color: 'var(--muted)' } },
                                    t('lineTotal'),
                                    ' ',
                                    h("strong", { style: { color: 'var(--ink)', fontSize: '12.5px' } }, (0, money_1.formatRupees)(lineTotal, locale)))))));
                    })),
                    produce.length > 6 && (h("div", { style: { marginTop: '10px' } },
                        h("button", { type: "button", onClick: () => changeView(()=>setShowAllProduce(!showAllProduce)), style: {
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--forest)',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                padding: 0,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                            } }, showAllProduce ? t('showFewer') : t('showMore', { count: produce.length - 6 })))))),
                h("div", { style: {
                        borderTop: '1px solid var(--line)',
                        marginTop: '20px',
                        paddingTop: '16px',
                        fontSize: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '7px',
                    } },
                    h("div", { style: { display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' } },
                        h("span", null,
                            visitType === 'day' ? t('visitTypes.day') : t('visitTypes.overnight'),
                            " (",
                            t('guestsCount', { count: pricing.guests }),
                            visitType === 'overnight' ? ` × ${t('nightsCount', { count: pricing.nights })}` : '',
                            ")"),
                        h("span", null, (0, money_1.formatRupees)(pricing.subtotalPaise, locale))),
                    pricing.discountPct > 0 && (h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            color: 'var(--leaf)',
                            fontWeight: 700,
                        } },
                        h("span", null, t('packageDiscount', { packageName: pricing.packageName, pct: pricing.discountPct })),
                        h("span", null,
                            "-",
                            (0, money_1.formatRupees)(pricing.discountPaise, locale)))),
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            color: 'var(--ink)',
                            fontWeight: 600,
                            borderTop: '1px dashed var(--line)',
                            paddingTop: '6px',
                            marginTop: '2px',
                        } },
                        h("span", null, t('stayTotal')),
                        h("span", null, (0, money_1.formatRupees)(pricing.discountedBasePaise, locale))),
                    pricing.addOnsTotalPaise > 0 && (h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            color: 'var(--forest)',
                            fontWeight: 600,
                            borderTop: '1px dashed var(--line)',
                            paddingTop: '6px',
                            marginTop: '2px',
                        } },
                        h("span", null, t('productsSummary')),
                        h("span", null,
                            "+",
                            (0, money_1.formatRupees)(pricing.addOnsTotalPaise, locale)))),
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            borderTop: '1px solid var(--line)',
                            marginTop: '6px',
                            paddingTop: '8px',
                            fontSize: '15px',
                            fontWeight: 800,
                            color: 'var(--ink)',
                        } },
                        h("span", null, t('total')),
                        h("span", null, (0, money_1.formatRupees)(pricing.totalPaise, locale))),
                    h(EcoScore_1.EcoScore, { variant: "summary", guests: guests, nights: visitType === 'overnight' ? nights : 1, visitType: visitType, organicPct: raw.organic_pct ?? farm.organicPct ?? 85 })),
                currentUserRole === 'farmer' ? (h("div", { style: {
                        background: '#fff3cd',
                        color: '#856404',
                        border: '1px solid #ffeeba',
                        padding: '12px 14px',
                        borderRadius: '2px',
                        fontSize: '12px',
                        lineHeight: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginTop: '12px',
                    } },
                    h(lucide_ui.AlertCircle, { size: 16, className: "shrink-0 text-amber-700" }),
                    h("span", null, t('farmerBookingBlocked')))) : (h("button", { className: "primary-btn submit-btn", type: "submit", disabled: loading },
                    loading ? t('submitting') : t('requestToBook'),
                    ' ',
                    h(lucide_ui.ArrowRight, { size: 17 }))),
                h("p", { className: "form-note" }, t('formNote')))))),
        sent && (h("section", { className: "booking-confirmation-section", style: {
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                marginTop: '36px',
                borderTop: '1px solid var(--line)',
                paddingTop: '36px',
                position: 'static',
                overflow: 'hidden',
            } },
            selectedAddOns.length > 0 && (h("div", { style: {
                    border: '1px solid var(--line)',
                    background: '#ffffff',
                    padding: '16px 20px',
                    marginBottom: '24px',
                    textAlign: 'left',
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                } },
                h("div", { style: { fontWeight: 700, fontSize: '13px', color: 'var(--forest)', marginBottom: '8px' } }, t('confirmation.reservedProductsHeading', { count: selectedAddOns.length })),
                h("ul", { style: { margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#53685d', lineHeight: 1.65 } }, produce
                    .filter((p) => selectedAddOns.includes(p.id))
                    .map((p) => {
                    const qty = productQuantities[p.id] || 1;
                    return (h("li", { key: p.id },
                        h("strong", null,
                            p.name,
                            " x ",
                            qty),
                        " \u00B7 ",
                        (0, money_1.formatRupees)(p.pricePaise * qty, locale),
                        " (",
                        t('confirmation.payAtFarmUponPickup'),
                        ")"));
                })))),
            h(EcoScore_1.EcoScore, { variant: "receipt", guests: guests, nights: visitType === 'overnight' ? nights : 1, visitType: visitType, organicPct: raw.organic_pct ?? farm.organicPct ?? 85, style: { width: '100%', maxWidth: '100%', boxSizing: 'border-box' } }),
            (() => {
                const reservations = Object.entries(productQuantities)
                    .filter(([, qty]) => qty > 0)
                    .map(([prodId, qty]) => {
                    const prod = produce.find((p) => p.id === prodId);
                    return {
                        id: prodId,
                        qty,
                        status: 'reserved',
                        product: prod
                            ? { name: prod.name, unit: prod.unit, price_paise: prod.pricePaise }
                            : undefined,
                    };
                });
                return (h(TripMap, { farm: {
                        name: farm.name,
                        slug: farm.slug,
                        place: farm.place,
                        region: farm.region,
                        lat: Number(farm.lat) || Number(raw.lat) || 17.0016,
                        lng: Number(farm.lng) || Number(raw.lng) || 73.312,
                        host_name: raw.host_name || farm.hostName || 'Rajesh Patil',
                        host_phone: raw.host_phone || farm.hostPhone || '+919800000002',
                        directions_steps: (raw.directions_steps && raw.directions_steps.length > 0)
                            ? raw.directions_steps
                            : farm.directionsSteps || [
                                'Take NH66 towards Ratnagiri',
                                'Turn at Mirya phata',
                                'Follow the board at the mango grove',
                            ],
                        landmark_note: raw.landmark_note || farm.landmarkNote,
                        landmarks: raw.landmarks || farm.landmarks || [],
                        nearby_services: raw.nearby_services || farm.nearbyServices,
                        allows_day_visit: raw.allows_day_visit ?? farm.allowsDayVisit,
                        day_visit_start: raw.day_visit_start || farm.dayVisitStart,
                        day_visit_end: raw.day_visit_end || farm.dayVisitEnd,
                        check_in_time: raw.check_in_time || farm.checkInTime,
                        check_out_time: raw.check_out_time || farm.checkOutTime,
                        last_safe_arrival: raw.last_safe_arrival || farm.lastSafeArrival,
                        host_contact_hours: raw.host_contact_hours || farm.hostContactHours,
                        rules: raw.rules || farm.rules || [],
                        activities: raw.activities || farm.activities || [],
                        crops: raw.farm_crops || farm.crops || [],
                    }, bookingId: bookingId, guestName: fullName, checkInDate: checkInDate, visitType: visitType, guests: guests, bookingStatus: bookingStatus, reservations: reservations }));
            })(),
            h("div", { className: "mt-6 flex gap-3 flex-wrap w-full" },
                h(link_1.default, { className: "primary-btn min-h-[44px] px-6 py-3 inline-flex items-center justify-center text-xs sm:text-sm font-bold no-underline w-full sm:w-auto", href: "/explore" }, t('confirmation.exploreMoreStays')))))));
}
});
