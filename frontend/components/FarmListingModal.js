define('components/FarmListingModal', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmListingModal = FarmListingModal;
const lucide_ui = require('icons');
const i18n = require('translations');
const LanguageSwitcher_1 = require('components/LanguageSwitcher');
const LocationPicker = ((props) => h(require('components/LocationPicker').LocationPicker, props));
const INDIAN_REGIONS = [
    'Maharashtra',
    'Himachal Pradesh',
    'Kashmir',
    'Kerala',
    'Punjab',
    'Karnataka',
    'Rajasthan',
    'Gujarat',
    'Uttarakhand',
    'Tamil Nadu',
    'West Bengal',
    'Assam',
];
const LANDMARK_TYPES = [
    'town',
    'highway_junction',
    'bridge',
    'toll_plaza',
    'fuel_station',
    'temple',
    'river',
    'landmark',
    'gate',
];
const inputStyle = {
    border: '1.5px solid var(--line)',
    borderRadius: '12px',
    padding: '12px 14px',
    fontSize: '14px',
    background: '#ffffff',
    color: 'var(--ink)',
    width: '100%',
};
const smallInputStyle = {
    border: '1px solid var(--line)',
    borderRadius: '10px',
    padding: '8px 10px',
    fontSize: '12.5px',
    background: '#ffffff',
    color: 'var(--ink)',
    width: '100%',
};
const labelStyle = {
    fontSize: '12.5px',
    fontWeight: 700,
    color: 'var(--ink)',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
};
function FarmListingModal(props) {
    const t = (0, i18n.useTranslations)('dashboard');
    if (!props.isOpen)
        return null;
    const { onClose, editingFarmId, listingStep, setListingStep, onNextStep, onSubmit, listingSubmitting, listingFormError, name, setName, region, setRegion, place, setPlace, priceRupees, setPriceRupees, maxGuests, setMaxGuests, allowsDayVisit, setAllowsDayVisit, dayVisitPriceRupees, setDayVisitPriceRupees, dayVisitStart, setDayVisitStart, dayVisitEnd, setDayVisitEnd, hostName, farmStory, setFarmStory, farmActivities, setFarmActivities, farmMeals, setFarmMeals, farmRooms, setFarmRooms, availableCrops, selectedCropIds, setSelectedCropIds, imageUrl, setImageUrl, galleryImages, isUploadingImages, onMultipleFilesUpload, onRemoveGalleryImage, lat, lng, onLocationChange, landmarkNote, setLandmarkNote, directionsSteps, setDirectionsSteps, landmarks, setLandmarks, nearbyServices, setNearbyServices, published, setPublished, } = props;
    const TOTAL_STEPS = 5;
    const progressPct = Math.round((listingStep / TOTAL_STEPS) * 100);
    const stepHeadings = {
        1: {
            title: editingFarmId ? t('farmModal.updateTitle', { name }) : t('farmModal.namaskarGreeting'),
            subtitle: editingFarmId ? t('farmModal.step1EditSub') : t('farmModal.namaskarSubtitle'),
        },
        2: {
            title: t('farmModal.step2Title'),
            subtitle: t('farmModal.step2Subtitle'),
        },
        3: {
            title: t('farmModal.step3Title'),
            subtitle: t('farmModal.step3Subtitle'),
        },
        4: {
            title: t('farmModal.step4Title'),
            subtitle: t('farmModal.step4Subtitle'),
        },
        5: {
            title: t('farmModal.step5Title'),
            subtitle: t('farmModal.step5Subtitle'),
        },
    };
    return (h("div", { role: "dialog", "aria-modal": "true", style: {
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 35, 27, 0.64)',
            backdropFilter: 'blur(6px)',
            zIndex: 10000,
            display: 'grid',
            placeItems: 'center',
            padding: '16px',
            overflowY: 'auto',
        } },
        h("div", { style: {
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: '22px',
                maxWidth: '640px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '24px 26px 22px',
                boxShadow: '0 24px 64px rgba(15, 35, 27, 0.26)',
                position: 'relative',
            } },
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '14px',
                    flexWrap: 'wrap',
                } },
                h("span", { style: {
                        fontSize: '11.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.8px',
                        color: 'var(--forest)',
                        background: '#eaf3e8',
                        padding: '5px 11px',
                        borderRadius: '999px',
                    } }, t('farmModal.stepProgress', { current: listingStep, total: TOTAL_STEPS })),
                h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                    h(LanguageSwitcher_1.LanguageSwitcher, { variant: "pills" }),
                    h("button", { type: "button", onClick: onClose, "aria-label": t('farmModal.close'), style: {
                            width: '34px',
                            height: '34px',
                            borderRadius: '999px',
                            background: '#f3f6f1',
                            color: 'var(--muted)',
                            display: 'grid',
                            placeItems: 'center',
                        } },
                        h(lucide_ui.X, { size: 17 })))),
            h("div", { style: {
                    height: '6px',
                    width: '100%',
                    background: '#edf2eb',
                    borderRadius: '999px',
                    overflow: 'hidden',
                    marginBottom: '22px',
                } },
                h("div", { style: {
                        height: '100%',
                        width: `${progressPct}%`,
                        background: 'var(--forest)',
                        borderRadius: '999px',
                        transition: 'width 0.25s ease',
                    } })),
            h("div", { style: { marginBottom: '20px' } },
                h("h2", { style: {
                        fontSize: listingStep === 1 ? '28px' : '22px',
                        fontWeight: 800,
                        margin: '0 0 6px',
                        color: 'var(--ink)',
                        letterSpacing: '-0.5px',
                        lineHeight: 1.2,
                    } }, stepHeadings[listingStep].title),
                h("p", { style: { margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.5 } }, stepHeadings[listingStep].subtitle)),
            listingFormError && (h("div", { style: {
                    background: '#fdf2f2',
                    border: '1px solid #f2c8c8',
                    borderRadius: '12px',
                    color: '#992222',
                    padding: '10px 14px',
                    fontSize: '13px',
                    marginBottom: '16px',
                } }, listingFormError)),
            h("form", { onSubmit: onSubmit },
                listingStep === 1 && (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '18px', padding: '4px 0 8px' } },
                    h("label", { style: labelStyle },
                        t('farmModal.nameLabel'),
                        h("input", { required: true, autoFocus: true, type: "text", value: name, onChange: (e) => setName(e.target.value), onKeyDown: (e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    onNextStep();
                                }
                            }, placeholder: t('farmModal.namePlaceholder'), style: { ...inputStyle, fontSize: '15px', padding: '14px 16px' } })),
                    h("label", { style: labelStyle },
                        t('farmModal.regionLabel'),
                        h("select", { value: region, onChange: (e) => setRegion(e.target.value), style: { ...inputStyle, fontSize: '15px', padding: '14px 16px' } }, INDIAN_REGIONS.map((reg) => (h("option", { key: reg, value: reg }, t(`farmModal.regions.${reg}`)))))))),
                listingStep === 2 && (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
                    h("label", { style: labelStyle },
                        t('farmModal.placeLabel'),
                        h("input", { required: true, autoFocus: true, type: "text", value: place, onChange: (e) => setPlace(e.target.value), placeholder: t('farmModal.placePlaceholder'), style: inputStyle })),
                    h("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' } },
                        h("label", { style: labelStyle },
                            t('farmModal.priceLabel'),
                            h("div", { style: { position: 'relative', display: 'flex', alignItems: 'center' } },
                                h("span", { style: {
                                        position: 'absolute',
                                        left: '14px',
                                        color: 'var(--forest)',
                                        fontWeight: 800,
                                        fontSize: '15px',
                                        pointerEvents: 'none',
                                    } }, "\u20B9"),
                                h("input", { required: true, type: "number", min: 1, value: priceRupees, onChange: (e) => setPriceRupees(e.target.value === '' ? '' : Number(e.target.value)), placeholder: t('farmModal.pricePlaceholder'), style: { ...inputStyle, paddingLeft: '30px' } }))),
                        h("label", { style: labelStyle },
                            t('farmModal.maxGuestsLabel'),
                            h("input", { required: true, type: "number", min: 1, max: 50, value: maxGuests, onChange: (e) => setMaxGuests(Number(e.target.value)), style: inputStyle }))),
                    h("div", { style: {
                            border: '1px solid var(--line)',
                            borderRadius: '14px',
                            background: '#f8fbf6',
                            padding: '14px 16px',
                        } },
                        h("label", { style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                fontSize: '13.5px',
                                fontWeight: 700,
                                color: 'var(--ink)',
                                cursor: 'pointer',
                            } },
                            h("input", { type: "checkbox", checked: allowsDayVisit, onChange: (e) => setAllowsDayVisit(e.target.checked), style: { accentColor: 'var(--forest)', width: '17px', height: '17px' } }),
                            t('farmModal.allowDayVisits')),
                        allowsDayVisit && (h("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '12px' } },
                            h("label", { style: { ...labelStyle, fontSize: '11.5px' } },
                                t('farmModal.dayPriceLabel'),
                                h("div", { style: { position: 'relative', display: 'flex', alignItems: 'center' } },
                                    h("span", { style: {
                                            position: 'absolute',
                                            left: '10px',
                                            color: 'var(--forest)',
                                            fontWeight: 700,
                                            fontSize: '12px',
                                            pointerEvents: 'none',
                                        } }, "\u20B9"),
                                    h("input", { type: "number", min: 1, value: dayVisitPriceRupees, onChange: (e) => setDayVisitPriceRupees(e.target.value === '' ? '' : Number(e.target.value)), placeholder: t('farmModal.dayPricePlaceholder'), style: { ...smallInputStyle, paddingLeft: '24px' } }))),
                            h("label", { style: { ...labelStyle, fontSize: '11.5px' } },
                                t('farmModal.startHourLabel'),
                                h("input", { type: "time", value: dayVisitStart, onChange: (e) => setDayVisitStart(e.target.value), style: smallInputStyle })),
                            h("label", { style: { ...labelStyle, fontSize: '11.5px' } },
                                t('farmModal.endHourLabel'),
                                h("input", { type: "time", value: dayVisitEnd, onChange: (e) => setDayVisitEnd(e.target.value), style: smallInputStyle }))))),
                    h("div", { style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12px',
                            color: 'var(--muted)',
                            background: '#f5f8f3',
                            borderRadius: '10px',
                            padding: '9px 12px',
                        } },
                        h(lucide_ui.ShieldCheck, { size: 15, style: { color: 'var(--forest)', flexShrink: 0 } }),
                        h("span", null, t('farmModal.hostingAsNote', { host: hostName }))))),
                listingStep === 3 && (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                    h("label", { style: labelStyle },
                        t('farmModal.storyAboutLabel'),
                        h("textarea", { required: true, rows: 2, value: farmStory, onChange: (e) => setFarmStory(e.target.value), placeholder: t('farmModal.storyAboutPlaceholder'), style: { ...inputStyle, resize: 'vertical', lineHeight: 1.45 } })),
                    h("label", { style: labelStyle },
                        t('farmModal.storyActivitiesLabel'),
                        h("textarea", { required: true, rows: 2, value: farmActivities, onChange: (e) => setFarmActivities(e.target.value), placeholder: t('farmModal.storyActivitiesPlaceholder'), style: { ...inputStyle, resize: 'vertical', lineHeight: 1.45 } })),
                    h("label", { style: labelStyle },
                        t('farmModal.storyMealsLabel'),
                        h("textarea", { required: true, rows: 2, value: farmMeals, onChange: (e) => setFarmMeals(e.target.value), placeholder: t('farmModal.storyMealsPlaceholder'), style: { ...inputStyle, resize: 'vertical', lineHeight: 1.45 } })),
                    h("label", { style: labelStyle },
                        t('farmModal.storyRoomsLabel'),
                        h("textarea", { required: true, rows: 2, value: farmRooms, onChange: (e) => setFarmRooms(e.target.value), placeholder: t('farmModal.storyRoomsPlaceholder'), style: { ...inputStyle, resize: 'vertical', lineHeight: 1.45 } })),
                    availableCrops.length > 0 && (h("div", { style: {
                            border: '1px solid var(--line)',
                            borderRadius: '14px',
                            background: '#fafcfa',
                            padding: '12px 14px',
                        } },
                        h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
                            h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } }, t('farmModal.seasonalCropsHeading')),
                            h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('farmModal.optionalBadge'))),
                        h("div", { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '105px', overflowY: 'auto' } }, availableCrops.map((crop) => {
                            const isSelected = selectedCropIds.includes(crop.id);
                            return (h("button", { key: crop.id, type: "button", onClick: () => {
                                    if (isSelected) {
                                        setSelectedCropIds(selectedCropIds.filter((id) => id !== crop.id));
                                    }
                                    else {
                                        setSelectedCropIds([...selectedCropIds, crop.id]);
                                    }
                                }, style: {
                                    padding: '5px 11px',
                                    fontSize: '11.5px',
                                    fontWeight: isSelected ? 700 : 500,
                                    background: isSelected ? 'var(--forest)' : '#ffffff',
                                    color: isSelected ? '#ffffff' : 'var(--ink)',
                                    border: '1px solid',
                                    borderColor: isSelected ? 'var(--forest)' : 'var(--line)',
                                    borderRadius: '999px',
                                    cursor: 'pointer',
                                } }, crop.name));
                        })))))),
                listingStep === 4 && (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
                    h("input", { type: "file", id: "farm-device-image-upload", multiple: true, accept: "image/*", style: { display: 'none' }, onChange: onMultipleFilesUpload }),
                    h("label", { htmlFor: "farm-device-image-upload", style: {
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            border: '2px dashed var(--leaf)',
                            borderRadius: '18px',
                            background: '#f6faf4',
                            padding: '30px 20px',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'background 0.15s ease',
                        } },
                        h("div", { style: {
                                width: '50px',
                                height: '50px',
                                borderRadius: '999px',
                                background: '#e4f0e1',
                                color: 'var(--forest)',
                                display: 'grid',
                                placeItems: 'center',
                            } }, isUploadingImages ? h(lucide_ui.Upload, { size: 22 }) : h(lucide_ui.ImagePlus, { size: 22 })),
                        h("div", null,
                            h("div", { style: { fontSize: '15px', fontWeight: 700, color: 'var(--ink)' } }, isUploadingImages ? t('farmModal.readingFiles') : t('farmModal.uploadPhotosDeviceTitle')),
                            h("div", { style: { fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' } }, t('farmModal.uploadPhotosDeviceHint')))),
                    galleryImages.length > 0 && (h("div", null,
                        h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' } },
                            h("span", { style: { fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)' } }, t('farmModal.photosHeading', { count: galleryImages.length })),
                            h("span", { style: { fontSize: '11.5px', color: 'var(--muted)' } }, t('farmModal.firstPhotoNote'))),
                        h("div", { style: {
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                                gap: '10px',
                            } }, galleryImages.map((imgSrc, idx) => {
                            const isCover = imgSrc === imageUrl;
                            return (h("div", { key: idx, style: {
                                    position: 'relative',
                                    aspectRatio: '1 / 1',
                                    borderRadius: '14px',
                                    overflow: 'hidden',
                                    border: isCover ? '2.5px solid var(--forest)' : '1px solid var(--line)',
                                    background: '#f4f6f2',
                                } },
                                h("img", { src: imgSrc, alt: `Farm photo ${idx + 1}`, style: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' } }),
                                isCover ? (h("span", { style: {
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        background: 'var(--forest)',
                                        color: '#fff',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        textAlign: 'center',
                                        padding: '3px 0',
                                        textTransform: 'uppercase',
                                    } }, t('farmModal.coverBadge'))) : (h("button", { type: "button", onClick: () => setImageUrl(imgSrc), style: {
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        background: 'rgba(15, 35, 27, 0.72)',
                                        color: '#fff',
                                        fontSize: '10px',
                                        fontWeight: 600,
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '3px 0',
                                        textAlign: 'center',
                                    } }, t('farmModal.setCover'))),
                                h("button", { type: "button", onClick: () => onRemoveGalleryImage(idx), title: t('farmModal.removePhoto'), style: {
                                        position: 'absolute',
                                        top: 6,
                                        right: 6,
                                        width: '22px',
                                        height: '22px',
                                        borderRadius: '999px',
                                        background: 'rgba(192, 57, 43, 0.92)',
                                        color: '#fff',
                                        border: 'none',
                                        cursor: 'pointer',
                                        display: 'grid',
                                        placeItems: 'center',
                                        padding: 0,
                                    } },
                                    h(lucide_ui.X, { size: 12 }))));
                        })))))),
                listingStep === 5 && (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '15px' } },
                    h("div", null,
                        h("label", { style: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' } },
                            h(lucide_ui.MapPin, { size: 14, style: { color: 'var(--forest)' } }),
                            t('farmModal.geolocationHeading')),
                        h("div", { style: { borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--line)' } },
                            h(LocationPicker, { lat: lat, lng: lng, onChange: onLocationChange }))),
                    h("label", { style: labelStyle },
                        h("span", null,
                            t('farmModal.landmarkRequiredLabel'),
                            ' ',
                            h("span", { style: { color: '#c0392b' } }, "*")),
                        h("input", { required: true, type: "text", value: landmarkNote, onChange: (e) => setLandmarkNote(e.target.value), placeholder: t('farmModal.landmarkPlaceholder'), style: inputStyle }),
                        h("span", { style: { fontSize: '11.5px', fontWeight: 500, color: 'var(--muted)' } }, t('farmModal.landmarkHelper'))),
                    h("details", { style: {
                            border: '1px solid var(--line)',
                            borderRadius: '14px',
                            background: '#fafcfa',
                            padding: '12px 14px',
                        } },
                        h("summary", { style: {
                                fontSize: '12.5px',
                                fontWeight: 700,
                                color: 'var(--ink)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                listStyle: 'none',
                            } },
                            h("span", null, t('farmModal.optionalExtrasTitle')),
                            h("span", { style: { display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 } },
                                t('farmModal.optionalBadge'),
                                " ",
                                h(lucide_ui.ChevronDown, { size: 14 }))),
                        h("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' } },
                            h("div", null,
                                h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
                                    h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } }, t('farmModal.directionsHeading')),
                                    h("button", { type: "button", onClick: () => setDirectionsSteps([...directionsSteps, '']), style: {
                                            fontSize: '11px',
                                            color: 'var(--forest)',
                                            fontWeight: 700,
                                            background: 'var(--mint)',
                                            padding: '4px 10px',
                                            borderRadius: '8px',
                                        } }, t('farmModal.addStep'))),
                                directionsSteps.map((step, idx) => (h("div", { key: idx, style: { display: 'flex', gap: '6px', marginBottom: '6px' } },
                                    h("input", { type: "text", value: step, onChange: (e) => {
                                            const copy = [...directionsSteps];
                                            copy[idx] = e.target.value;
                                            setDirectionsSteps(copy);
                                        }, placeholder: t('farmModal.stepPlaceholder', { step: idx + 1 }), style: { ...smallInputStyle, flex: 1 } }),
                                    directionsSteps.length > 1 && (h("button", { type: "button", onClick: () => setDirectionsSteps(directionsSteps.filter((_, i) => i !== idx)), style: {
                                            padding: '0 9px',
                                            color: '#c0392b',
                                            background: '#fff',
                                            border: '1px solid var(--line)',
                                            borderRadius: '9px',
                                        } },
                                        h(lucide_ui.X, { size: 14 }))))))),
                            h("div", null,
                                h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
                                    h("span", { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink)' } }, t('farmModal.landmarksHeading')),
                                    h("button", { type: "button", onClick: () => setLandmarks([
                                            ...landmarks,
                                            { name: '', type: 'town', note: '', distance_km_to_farm: '' },
                                        ]), style: {
                                            fontSize: '11px',
                                            color: 'var(--forest)',
                                            fontWeight: 700,
                                            background: 'var(--mint)',
                                            padding: '4px 10px',
                                            borderRadius: '8px',
                                        } }, t('farmModal.addLandmark'))),
                                landmarks.map((lm, idx) => (h("div", { key: idx, style: {
                                        display: 'grid',
                                        gridTemplateColumns: '1.2fr 1fr 1.2fr 0.8fr auto',
                                        gap: '6px',
                                        marginBottom: '6px',
                                        alignItems: 'center',
                                    } },
                                    h("input", { type: "text", value: lm.name, onChange: (e) => {
                                            const copy = [...landmarks];
                                            copy[idx] = { ...copy[idx], name: e.target.value };
                                            setLandmarks(copy);
                                        }, placeholder: t('farmModal.landmarkNamePlaceholder'), style: smallInputStyle }),
                                    h("select", { value: lm.type, onChange: (e) => {
                                            const copy = [...landmarks];
                                            copy[idx] = { ...copy[idx], type: e.target.value };
                                            setLandmarks(copy);
                                        }, style: smallInputStyle }, LANDMARK_TYPES.map((lt) => (h("option", { key: lt, value: lt }, t(`farmModal.landmarkTypes.${lt}`))))),
                                    h("input", { type: "text", value: lm.note, onChange: (e) => {
                                            const copy = [...landmarks];
                                            copy[idx] = { ...copy[idx], note: e.target.value };
                                            setLandmarks(copy);
                                        }, placeholder: t('farmModal.landmarkNotePlaceholder'), style: smallInputStyle }),
                                    h("input", { type: "number", step: "0.1", value: lm.distance_km_to_farm, onChange: (e) => {
                                            const copy = [...landmarks];
                                            copy[idx] = {
                                                ...copy[idx],
                                                distance_km_to_farm: e.target.value === '' ? '' : parseFloat(e.target.value),
                                            };
                                            setLandmarks(copy);
                                        }, placeholder: t('farmModal.kmToFarmPlaceholder'), style: smallInputStyle }),
                                    h("button", { type: "button", onClick: () => setLandmarks(landmarks.filter((_, i) => i !== idx)), style: {
                                            padding: '7px 8px',
                                            color: '#c0392b',
                                            background: '#fff',
                                            border: '1px solid var(--line)',
                                            borderRadius: '9px',
                                        } },
                                        h(lucide_ui.X, { size: 13 })))))),
                            h("div", null,
                                h("span", { style: { display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' } }, t('farmModal.nearbyServicesHeading')),
                                h("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px' } },
                                    h("input", { type: "text", placeholder: t('farmModal.hospitalName'), value: nearbyServices.hospital?.name || '', onChange: (e) => setNearbyServices({
                                            ...nearbyServices,
                                            hospital: { ...nearbyServices.hospital, name: e.target.value },
                                        }), style: smallInputStyle }),
                                    h("input", { type: "text", placeholder: t('farmModal.stationName'), value: nearbyServices.fuel?.name || '', onChange: (e) => setNearbyServices({
                                            ...nearbyServices,
                                            fuel: { ...nearbyServices.fuel, name: e.target.value },
                                        }), style: smallInputStyle }),
                                    h("input", { type: "text", placeholder: t('farmModal.atmName'), value: nearbyServices.atm?.name || '', onChange: (e) => setNearbyServices({
                                            ...nearbyServices,
                                            atm: { ...nearbyServices.atm, name: e.target.value },
                                        }), style: smallInputStyle }),
                                    h("input", { type: "text", placeholder: t('farmModal.pharmacyName'), value: nearbyServices.pharmacy?.name || '', onChange: (e) => setNearbyServices({
                                            ...nearbyServices,
                                            pharmacy: { ...nearbyServices.pharmacy, name: e.target.value },
                                        }), style: smallInputStyle }))))),
                    h("label", { style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            fontSize: '13px',
                            fontWeight: 700,
                            color: 'var(--ink)',
                            padding: '11px 14px',
                            borderRadius: '12px',
                            background: '#f4f9f2',
                            border: '1px solid var(--line)',
                            cursor: 'pointer',
                        } },
                        h("input", { type: "checkbox", checked: published, onChange: (e) => setPublished(e.target.checked), style: { accentColor: 'var(--forest)', width: '16px', height: '16px' } }),
                        t('farmModal.publishedImmediate')))),
                h("div", { style: {
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        marginTop: '24px',
                        paddingTop: '16px',
                        borderTop: '1px solid var(--line)',
                    } },
                    listingStep > 1 ? (h("button", { type: "button", onClick: () => setListingStep((listingStep - 1)), className: "outline-btn", style: { marginLeft: 0, borderRadius: '12px', padding: '11px 18px' } },
                        h(lucide_ui.ArrowLeft, { size: 15 }),
                        " ",
                        t('farmModal.previousStep'))) : (h("div", null)),
                    listingStep < TOTAL_STEPS ? (h("button", { type: "button", onClick: onNextStep, className: "primary-btn", style: { borderRadius: '12px', padding: '12px 24px', fontSize: '14px' } },
                        t('farmModal.nextStep'),
                        " ",
                        h(lucide_ui.ArrowRight, { size: 15 }))) : (h("button", { type: "submit", disabled: listingSubmitting, className: "primary-btn", style: { borderRadius: '12px', padding: '12px 24px', fontSize: '14px' } },
                        h(lucide_ui.Check, { size: 15 }),
                        ' ',
                        listingSubmitting
                            ? t('farmModal.savingListing')
                            : editingFarmId
                                ? t('farmModal.updateListing')
                                : t('farmModal.createListing'))))))));
}
});
