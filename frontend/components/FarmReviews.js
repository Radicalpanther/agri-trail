define('components/FarmReviews', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmReviews = FarmReviews;
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const i18n = require('translations');
const client_1 = require('lib/supabase/client');
function StarRating({ rating, size = 14, interactive = false, onChange, }) {
    const [hoverVal, setHoverVal] = (0, ui.useState)(null);
    const activeRating = hoverVal !== null ? hoverVal : rating;
    return (h("div", { style: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
        }, role: interactive ? 'radiogroup' : undefined, onMouseLeave: () => interactive && setHoverVal(null) }, [1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= activeRating;
        return (h("button", { key: star, type: "button", disabled: !interactive, onClick: () => interactive && onChange && onChange(star), onMouseEnter: () => interactive && setHoverVal(star), onFocus: () => interactive && setHoverVal(star), onBlur: () => interactive && setHoverVal(null), "aria-label": interactive ? `${star} star${star > 1 ? 's' : ''}` : undefined, style: {
                padding: 0,
                background: 'none',
                border: 'none',
                cursor: interactive ? 'pointer' : 'default',
                display: 'inline-flex',
                alignItems: 'center',
                color: isFilled ? 'var(--gold)' : '#d5ddd3',
                transition: 'transform 0.1s ease',
            } },
            h(lucide_ui.Star, { size: size, strokeWidth: 1.5, fill: isFilled ? 'currentColor' : 'none' })));
    })));
}
function FarmReviews({ farmId, farmSlug, farmName, initialRatingAvg, initialReviewCount, initialReviews, }) {
    const t = (0, i18n.useTranslations)('farmDetail.reviews');
    const locale = (0, i18n.useLocale)();
    const [reviews, setReviews] = (0, ui.useState)(initialReviews);
    const [currentUser, setCurrentUser] = (0, ui.useState)(null);
    const [userChecked, setUserChecked] = (0, ui.useState)(false);
    const [eligibleBooking, setEligibleBooking] = (0, ui.useState)(null);
    const [lightboxIndex, setLightboxIndex] = (0, ui.useState)(null);
    const [ratingFood, setRatingFood] = (0, ui.useState)(5);
    const [ratingCleanliness, setRatingCleanliness] = (0, ui.useState)(5);
    const [ratingHospitality, setRatingHospitality] = (0, ui.useState)(5);
    const [ratingLocation, setRatingLocation] = (0, ui.useState)(5);
    const [comment, setComment] = (0, ui.useState)('');
    const [selectedFiles, setSelectedFiles] = (0, ui.useState)([]);
    const [filePreviews, setFilePreviews] = (0, ui.useState)([]);
    const [submitting, setSubmitting] = (0, ui.useState)(false);
    const [formError, setFormError] = (0, ui.useState)(null);
    const [formSuccess, setFormSuccess] = (0, ui.useState)(null);
    const fileInputRef = (0, ui.useRef)(null);
    (0, ui.useEffect)(() => {
        const supabase = (0, client_1.createClient)();
        let isMounted = true;
        async function checkUserEligibility() {
            try {
                const { data: { user }, } = await supabase.auth.getUser();
                if (!isMounted)
                    return;
                setCurrentUser(user);
                setUserChecked(true);
                if (user) {
                    const { data: bookings } = await supabase
                        .from('bookings')
                        .select('id, status, check_in')
                        .eq('farm_id', farmId)
                        .eq('tourist_id', user.id)
                        .in('status', ['confirmed', 'completed']);
                    if (isMounted && bookings && bookings.length > 0) {
                        setEligibleBooking(bookings[0]);
                    }
                }
            }
            catch {
                if (isMounted)
                    setUserChecked(true);
            }
        }
        checkUserEligibility();
        return () => {
            isMounted = false;
        };
    }, [farmId]);
    const allPhotos = (0, ui.useMemo)(() => {
        const list = [];
        reviews.forEach((r) => {
            if (r.review_photos && r.review_photos.length > 0) {
                r.review_photos.forEach((p) => {
                    if (p.url) {
                        list.push({
                            id: p.id,
                            url: p.url,
                            guestName: r.profiles?.full_name || 'Verified guest',
                        });
                    }
                });
            }
        });
        return list;
    }, [reviews]);
    (0, ui.useEffect)(() => {
        if (lightboxIndex === null)
            return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape')
                setLightboxIndex(null);
            if (e.key === 'ArrowRight') {
                setLightboxIndex((prev) => prev !== null ? (prev + 1) % allPhotos.length : 0);
            }
            if (e.key === 'ArrowLeft') {
                setLightboxIndex((prev) => prev !== null ? (prev - 1 + allPhotos.length) % allPhotos.length : 0);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxIndex, allPhotos.length]);
    const { foodAvg, cleanlinessAvg, hospitalityAvg, locationAvg, overallAvg, totalCount } = (0, ui.useMemo)(() => {
        if (reviews.length === 0) {
            const fallbackVal = Number(initialRatingAvg) || 4.8;
            return {
                foodAvg: fallbackVal,
                cleanlinessAvg: fallbackVal,
                hospitalityAvg: fallbackVal,
                locationAvg: fallbackVal,
                overallAvg: fallbackVal.toFixed(1),
                totalCount: initialReviewCount || 0,
            };
        }
        let fSum = 0;
        let cSum = 0;
        let hSum = 0;
        let lSum = 0;
        reviews.forEach((r) => {
            fSum += r.rating_food || 5;
            cSum += r.rating_cleanliness || 5;
            hSum += r.rating_hospitality || 5;
            lSum += r.rating_location || 5;
        });
        const len = reviews.length;
        const fAvg = Math.round((fSum / len) * 10) / 10;
        const cAvg = Math.round((cSum / len) * 10) / 10;
        const hAvg = Math.round((hSum / len) * 10) / 10;
        const lAvg = Math.round((lSum / len) * 10) / 10;
        const oAvg = (Math.round(((fSum + cSum + hSum + lSum) / (len * 4)) * 10) / 10).toFixed(1);
        return {
            foodAvg: fAvg,
            cleanlinessAvg: cAvg,
            hospitalityAvg: hAvg,
            locationAvg: lAvg,
            overallAvg: oAvg,
            totalCount: len,
        };
    }, [reviews, initialRatingAvg, initialReviewCount]);
    const handleFileChange = (e) => {
        setFormError(null);
        if (!e.target.files)
            return;
        const filesArray = Array.from(e.target.files);
        const combinedFiles = [...selectedFiles, ...filesArray].slice(0, 3);
        if (filesArray.length + selectedFiles.length > 3) {
            setFormError(t('errors.maxPhotos'));
        }
        for (const file of combinedFiles) {
            if (file.size > 3 * 1024 * 1024) {
                setFormError(t('errors.fileSize', { name: file.name }));
                return;
            }
            if (!file.type.startsWith('image/')) {
                setFormError(t('errors.fileType', { name: file.name }));
                return;
            }
        }
        setSelectedFiles(combinedFiles);
        const previews = combinedFiles.map((file) => URL.createObjectURL(file));
        setFilePreviews(previews);
    };
    const removeFile = (index) => {
        const updatedFiles = selectedFiles.filter((_, i) => i !== index);
        setSelectedFiles(updatedFiles);
        const updatedPreviews = filePreviews.filter((_, i) => i !== index);
        setFilePreviews(updatedPreviews);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setFormError(null);
        setFormSuccess(null);
        if (!comment || comment.trim().length < 5) {
            setFormError(t('errors.minComment'));
            return;
        }
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('farmId', farmId);
            if (eligibleBooking?.id) {
                formData.append('bookingId', eligibleBooking.id);
            }
            formData.append('ratingFood', String(ratingFood));
            formData.append('ratingCleanliness', String(ratingCleanliness));
            formData.append('ratingHospitality', String(ratingHospitality));
            formData.append('ratingLocation', String(ratingLocation));
            formData.append('comment', comment.trim());
            selectedFiles.forEach((file) => {
                formData.append('photos', file);
            });
            const res = await previewRequest('/api/reviews', {
                method: 'POST',
                body: formData,
            });
            const data = await res.json();
            if (!res.ok) {
                setFormError(data.error || t('errors.generic'));
                return;
            }
            const createdReview = {
                ...data.review,
                profiles: {
                    full_name: currentUser?.user_metadata?.full_name || t('verifiedGuest'),
                },
            };
            setReviews((prev) => [createdReview, ...prev]);
            setComment('');
            setSelectedFiles([]);
            setFilePreviews([]);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            setFormSuccess(t('success'));
        }
        catch {
            setFormError(t('errors.network'));
        }
        finally {
            setSubmitting(false);
        }
    };
    const openLightboxForPhotoUrl = (url) => {
        const index = allPhotos.findIndex((p) => p.url === url);
        if (index !== -1) {
            setLightboxIndex(index);
        }
        else {
            setLightboxIndex(0);
        }
    };
    return (h("section", { id: "reviews", style: {
            marginTop: '40px',
            borderTop: '1px solid var(--line)',
            paddingTop: '32px',
        } },
        allPhotos.length > 0 && (h("div", { style: { marginBottom: '32px' } },
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '12px',
                } },
                h("div", null,
                    h("p", { className: "section-kicker", style: { margin: '0 0 2px' } }, t('snapshotsKicker')),
                    h("h3", { style: {
                            fontSize: '16px',
                            fontWeight: 800,
                            color: 'var(--ink)',
                            margin: 0,
                            letterSpacing: '-0.3px',
                        } }, t('photosHeading', { count: allPhotos.length }))),
                h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('clickToEnlarge'))),
            h("div", { style: {
                    display: 'flex',
                    gap: '10px',
                    overflowX: 'auto',
                    paddingBottom: '8px',
                    scrollbarWidth: 'thin',
                } }, allPhotos.map((photo, index) => (h("button", { key: `${photo.id}-${index}`, type: "button", onClick: () => setLightboxIndex(index), "aria-label": `View photo ${index + 1} from ${photo.guestName}`, style: {
                    flexShrink: 0,
                    width: '115px',
                    height: '85px',
                    border: '1px solid var(--line)',
                    background: '#f0f3ee',
                    padding: 0,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    position: 'relative',
                } },
                h("img", { src: photo.url, alt: `Guest snapshot ${index + 1}`, style: {
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                    } }))))))),
        h("div", { style: { marginBottom: '36px' } },
            h("p", { className: "section-kicker", style: { margin: '0 0 4px' } }, t('verifiedRatingsKicker')),
            h("h2", { style: {
                    fontSize: '22px',
                    fontWeight: 800,
                    letterSpacing: '-0.6px',
                    margin: '0 0 20px',
                    color: 'var(--ink)',
                } }, t('guestSatisfactionHeading')),
            h("div", { className: "reviews-summary-grid", style: {
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px, 260px) 1fr',
                    gap: '32px',
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    padding: '24px 26px',
                    alignItems: 'center',
                } },
                h("div", { className: "reviews-score-box", style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        borderRight: '1px solid var(--line)',
                        paddingRight: '24px',
                    } },
                    h("div", { style: {
                            fontSize: '44px',
                            fontWeight: 800,
                            letterSpacing: '-1.5px',
                            lineHeight: 1,
                            color: 'var(--ink)',
                        } }, overallAvg),
                    h("div", null,
                        h(StarRating, { rating: Math.round(Number(overallAvg)), size: 18 })),
                    h("div", { style: { fontSize: '12px', color: 'var(--muted)', marginTop: '4px' } }, t('basedOnStays', { count: totalCount }))),
                h("div", { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
                    { label: t('ratings.food'), value: foodAvg },
                    { label: t('ratings.cleanliness'), value: cleanlinessAvg },
                    { label: t('ratings.hospitality'), value: hospitalityAvg },
                    { label: t('ratings.location'), value: locationAvg },
                ].map((item) => (h("div", { key: item.label, className: "rating-bar-row", style: {
                        display: 'grid',
                        gridTemplateColumns: '140px 1fr 34px',
                        alignItems: 'center',
                        gap: '14px',
                        fontSize: '12.5px',
                    } },
                    h("span", { style: { color: 'var(--ink)', fontWeight: 600 } }, item.label),
                    h("div", { style: {
                            height: '7px',
                            background: '#eef2ec',
                            overflow: 'hidden',
                            borderRadius: '2px',
                        } },
                        h("div", { style: {
                                height: '100%',
                                background: 'var(--forest)',
                                width: `${(Math.min(5, item.value) / 5) * 100}%`,
                                borderRadius: '2px',
                            } })),
                    h("span", { style: {
                            fontWeight: 700,
                            textAlign: 'right',
                            color: 'var(--ink)',
                        } }, item.value.toFixed(1)))))))),
        h("div", { style: {
                border: '1px solid var(--line)',
                background: '#ffffff',
                padding: '24px',
                marginBottom: '36px',
            } },
            h("div", { style: { marginBottom: '16px' } },
                h("p", { className: "section-kicker", style: { margin: '0 0 2px' } }, t('formKicker')),
                h("h3", { style: {
                        fontSize: '18px',
                        fontWeight: 800,
                        color: 'var(--ink)',
                        margin: 0,
                        letterSpacing: '-0.4px',
                    } }, t('formHeading'))),
            !userChecked ? (h("p", { style: { fontSize: '13px', color: 'var(--muted)', margin: 0 } }, t('checkingEligibility'))) : !currentUser ? (h("div", { style: {
                    background: 'var(--mint)',
                    border: '1px solid #c8dcc4',
                    padding: '16px 18px',
                    fontSize: '13px',
                    color: 'var(--forest)',
                    lineHeight: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                } },
                h("div", null,
                    h("strong", null, t('haveYouStayed', { farmName })),
                    h("div", { style: { fontSize: '12px', color: 'var(--muted)', marginTop: '2px' } }, t('signInPrompt'))),
                h(link_1.default, { href: `/login?redirect=/farms/${farmSlug}#reviews`, className: "primary-btn", style: {
                        textDecoration: 'none',
                        padding: '8px 14px',
                        fontSize: '12px',
                    } }, t('signInBtn')))) : !eligibleBooking ? (h("div", { style: {
                    background: '#fdf7f0',
                    border: '1px solid #f2dec4',
                    padding: '14px 16px',
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: '#87561f',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                } },
                h(lucide_ui.AlertCircle, { size: 16, style: { flexShrink: 0, marginTop: '2px' } }),
                h("div", null,
                    h("strong", null, t('verifiedOnlyTitle')),
                    " ",
                    t('verifiedOnlyDesc', { farmName })))) : (h("form", { onSubmit: handleSubmitReview },
                formError && (h("div", { style: {
                        background: '#fdf2f2',
                        border: '1px solid #f2c8c8',
                        color: '#992222',
                        padding: '10px 14px',
                        fontSize: '12px',
                        marginBottom: '16px',
                    } }, formError)),
                formSuccess && (h("div", { style: {
                        background: 'var(--mint)',
                        border: '1px solid #c8dcc4',
                        color: 'var(--forest)',
                        padding: '10px 14px',
                        fontSize: '12px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                    } },
                    h(lucide_ui.CheckCircle2, { size: 16 }),
                    h("span", null, formSuccess))),
                h("div", { style: {
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '16px',
                        marginBottom: '20px',
                        background: '#fafcfa',
                        border: '1px solid var(--line)',
                        padding: '16px',
                    } },
                    h("div", null,
                        h("label", { style: {
                                display: 'block',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: 'var(--muted)',
                                marginBottom: '4px',
                                letterSpacing: '0.6px',
                            } }, t('ratings.food')),
                        h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                            h(StarRating, { rating: ratingFood, size: 18, interactive: true, onChange: setRatingFood }),
                            h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } },
                                ratingFood,
                                "/5"))),
                    h("div", null,
                        h("label", { style: {
                                display: 'block',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: 'var(--muted)',
                                marginBottom: '4px',
                                letterSpacing: '0.6px',
                            } }, t('ratings.cleanliness')),
                        h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                            h(StarRating, { rating: ratingCleanliness, size: 18, interactive: true, onChange: setRatingCleanliness }),
                            h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } },
                                ratingCleanliness,
                                "/5"))),
                    h("div", null,
                        h("label", { style: {
                                display: 'block',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: 'var(--muted)',
                                marginBottom: '4px',
                                letterSpacing: '0.6px',
                            } }, t('ratings.hospitality')),
                        h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                            h(StarRating, { rating: ratingHospitality, size: 18, interactive: true, onChange: setRatingHospitality }),
                            h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } },
                                ratingHospitality,
                                "/5"))),
                    h("div", null,
                        h("label", { style: {
                                display: 'block',
                                fontSize: '11px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: 'var(--muted)',
                                marginBottom: '4px',
                                letterSpacing: '0.6px',
                            } }, t('ratings.location')),
                        h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                            h(StarRating, { rating: ratingLocation, size: 18, interactive: true, onChange: setRatingLocation }),
                            h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } },
                                ratingLocation,
                                "/5")))),
                h("div", { style: { marginBottom: '18px' } },
                    h("label", { style: {
                            display: 'block',
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'var(--ink)',
                            marginBottom: '6px',
                        } }, t('writtenReviewLabel')),
                    h("textarea", { required: true, rows: 4, value: comment, onChange: (e) => setComment(e.target.value), placeholder: t('placeholder'), style: {
                            width: '100%',
                            border: '1px solid var(--line)',
                            padding: '12px',
                            fontSize: '13px',
                            fontFamily: 'Arial, Helvetica, sans-serif',
                            color: 'var(--ink)',
                            outline: 'none',
                            resize: 'vertical',
                        } })),
                h("div", { style: { marginBottom: '20px' } },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'baseline',
                            marginBottom: '6px',
                        } },
                        h("label", { style: {
                                fontSize: '12px',
                                fontWeight: 700,
                                color: 'var(--ink)',
                            } }, t('photosLabel')),
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('photosHelp'))),
                    h("input", { ref: fileInputRef, type: "file", multiple: true, accept: "image/png, image/jpeg, image/webp, image/gif, image/jpg", onChange: handleFileChange, disabled: selectedFiles.length >= 3, style: { display: 'none' }, id: "review-photo-upload" }),
                    h("div", { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
                        selectedFiles.length < 3 && (h("label", { htmlFor: "review-photo-upload", style: {
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 14px',
                                border: '1px dashed var(--leaf)',
                                background: 'var(--mint)',
                                color: 'var(--forest)',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                            } },
                            h(lucide_ui.Upload, { size: 14 }),
                            h("span", null, t('choosePhotos', { remaining: 3 - selectedFiles.length })))),
                        filePreviews.map((url, i) => (h("div", { key: url, style: {
                                position: 'relative',
                                width: '64px',
                                height: '64px',
                                border: '1px solid var(--line)',
                                background: '#f4f6f3',
                                overflow: 'hidden',
                            } },
                            h("img", { src: url, alt: `Upload preview ${i + 1}`, style: {
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                } }),
                            h("button", { type: "button", onClick: () => removeFile(i), "aria-label": t('removePhoto'), style: {
                                    position: 'absolute',
                                    top: 2,
                                    right: 2,
                                    background: 'rgba(23, 53, 43, 0.8)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '18px',
                                    height: '18px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    cursor: 'pointer',
                                    padding: 0,
                                } },
                                h(lucide_ui.X, { size: 11, strokeWidth: 2 }))))))),
                h("button", { type: "submit", disabled: submitting, className: "primary-btn", style: {
                        fontSize: '13px',
                        padding: '12px 20px',
                    } }, submitting ? t('submitting') : t('submitBtn'))))),
        h("div", null,
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: '16px',
                } },
                h("h3", { style: {
                        fontSize: '18px',
                        fontWeight: 800,
                        color: 'var(--ink)',
                        margin: 0,
                        letterSpacing: '-0.4px',
                    } }, t('feedHeading', { count: reviews.length })),
                h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('feedSubhead'))),
            reviews.length === 0 ? (h("div", { style: {
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    padding: '28px',
                    textAlign: 'center',
                    color: 'var(--muted)',
                    fontSize: '13px',
                } }, t('noReviews'))) : (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, reviews.map((rev) => {
                const guestName = rev.profiles?.full_name || t('verifiedGuest');
                const dateLocale = locale === 'mr' ? 'mr-IN' : locale === 'hi' ? 'hi-IN' : 'en-IN';
                const dateStr = rev.created_at
                    ? new Intl.DateTimeFormat(dateLocale, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                    }).format(new Date(rev.created_at))
                    : t('recentStay');
                const revAvg = Math.round(((rev.rating_food +
                    rev.rating_cleanliness +
                    rev.rating_hospitality +
                    rev.rating_location) /
                    4) *
                    10) / 10;
                const photos = rev.review_photos || [];
                return (h("article", { key: rev.id, style: {
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        padding: '20px 22px',
                    } },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: '8px',
                            flexWrap: 'wrap',
                            gap: '8px',
                        } },
                        h("div", null,
                            h("div", { style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    marginBottom: '2px',
                                } },
                                h("strong", { style: {
                                        fontSize: '14px',
                                        color: 'var(--ink)',
                                    } }, guestName),
                                h("span", { style: {
                                        background: 'var(--mint)',
                                        color: 'var(--forest)',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        padding: '2px 6px',
                                        borderRadius: '2px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '3px',
                                    } },
                                    h(lucide_ui.CheckCircle2, { size: 10 }),
                                    " ",
                                    t('verifiedStay'))),
                            h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, dateStr)),
                        h("div", { style: { textAlign: 'right' } },
                            h(StarRating, { rating: Math.round(revAvg), size: 14 }),
                            h("div", { style: {
                                    fontSize: '10.5px',
                                    color: 'var(--muted)',
                                    marginTop: '2px',
                                } }, t('ratingSummary', {
                                food: rev.rating_food,
                                cleanliness: rev.rating_cleanliness,
                                hospitality: rev.rating_hospitality,
                                location: rev.rating_location,
                            })))),
                    h("p", { style: {
                            fontSize: '13.5px',
                            lineHeight: 1.65,
                            color: '#405247',
                            margin: '12px 0 0',
                        } }, rev.comment),
                    photos.length > 0 && (h("div", { style: {
                            display: 'flex',
                            gap: '8px',
                            marginTop: '14px',
                            flexWrap: 'wrap',
                        } }, photos.map((photo, pIdx) => (h("button", { key: `${photo.id || pIdx}`, type: "button", onClick: () => openLightboxForPhotoUrl(photo.url), "aria-label": t('photoAlt', { name: guestName }), style: {
                            width: '72px',
                            height: '72px',
                            border: '1px solid var(--line)',
                            background: '#f4f6f3',
                            padding: 0,
                            cursor: 'pointer',
                            overflow: 'hidden',
                        } },
                        h("img", { src: photo.url, alt: t('photoThumbnailAlt'), style: {
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: 'block',
                            } }))))))));
            })))),
        lightboxIndex !== null && allPhotos[lightboxIndex] && (h("div", { role: "dialog", "aria-modal": "true", "aria-label": "Enlarged photo view", onClick: () => setLightboxIndex(null), style: {
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 35, 27, 0.94)',
                backdropFilter: 'blur(3px)',
                zIndex: 10000,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
            } },
            h("div", { onClick: (e) => e.stopPropagation(), style: {
                    position: 'absolute',
                    top: '16px',
                    left: '20px',
                    right: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    color: '#ffffff',
                } },
                h("div", { style: { fontSize: '12.5px', color: '#c7d6c9' } }, t('lightboxTitle', {
                    current: lightboxIndex + 1,
                    total: allPhotos.length,
                    name: allPhotos[lightboxIndex].guestName,
                })),
                h("button", { type: "button", onClick: () => setLightboxIndex(null), "aria-label": "Close photo lightbox", style: {
                        color: '#ffffff',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        padding: '6px 12px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                    } },
                    h(lucide_ui.X, { size: 16 }),
                    " ",
                    t('lightboxClose'))),
            h("div", { onClick: (e) => e.stopPropagation(), style: {
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    maxWidth: '92vw',
                    maxHeight: '82vh',
                } },
                allPhotos.length > 1 && (h("button", { type: "button", className: "lightbox-prev-btn", onClick: () => setLightboxIndex((lightboxIndex - 1 + allPhotos.length) % allPhotos.length), "aria-label": "Previous photo", style: {
                        position: 'absolute',
                        left: '-48px',
                        color: '#ffffff',
                        background: 'rgba(23, 53, 43, 0.75)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        width: '36px',
                        height: '36px',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        zIndex: 2,
                    } },
                    h(lucide_ui.ChevronLeft, { size: 22 }))),
                h("img", { src: allPhotos[lightboxIndex].url, alt: `Enlarged view by ${allPhotos[lightboxIndex].guestName}`, style: {
                        maxWidth: '90vw',
                        maxHeight: '78vh',
                        objectFit: 'contain',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
                    } }),
                allPhotos.length > 1 && (h("button", { type: "button", className: "lightbox-next-btn", onClick: () => setLightboxIndex((lightboxIndex + 1) % allPhotos.length), "aria-label": "Next photo", style: {
                        position: 'absolute',
                        right: '-48px',
                        color: '#ffffff',
                        background: 'rgba(23, 53, 43, 0.75)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        width: '36px',
                        height: '36px',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        zIndex: 2,
                    } },
                    h(lucide_ui.ChevronRight, { size: 22 }))))))));
}
});
