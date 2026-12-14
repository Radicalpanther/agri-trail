define('app/dashboard/page', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = DashboardPage;
const loading_1 = require('app/dashboard/loading');
const LoadingSkeleton_1 = require('components/LoadingSkeleton');
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const money_1 = require('lib/money');
const TelegramConnect_1 = require('components/TelegramConnect');
const FarmListingModal_1 = require('components/FarmListingModal');
const i18n = require('translations');
const LocationPicker = ((props) => h(require('components/LocationPicker').LocationPicker, props));
const TripMap = MapPreview;
function PortalPhoto({farm}) {
    const [failed,setFailed] = ui.useState(false);
    const initials = farm.name.split(' ').slice(0,2).map(word=>word[0]).join('');
    return failed ? h('span',{className:'farm-initials','aria-label':farm.name},initials)
        : h('img',{src:farm.image_url,alt:farm.name,onError:()=>setFailed(true)});
}
function useExpandableList() {
    const [expanded, setExpanded] = ui.useState(false);
    return [expanded, update=>changeView(()=>setExpanded(update))];
}
function DashboardPage() {
    const t = (0, i18n.useTranslations)('dashboard');
    const tBooking = (0, i18n.useTranslations)('booking');
    const locale = (0, i18n.useLocale)();
    const getStatusLabel = (status) => {
        const map = {
            pending: tBooking('statuses.pending'),
            confirmed: tBooking('statuses.confirmed'),
            declined: tBooking('statuses.declined'),
            completed: tBooking('statuses.completed'),
            cancelled: tBooking('statuses.cancelled'),
        };
        return map[status.toLowerCase()] || status;
    };
    const getReservationStatusLabel = (status) => {
        const map = {
            reserved: t('inventory.reservationStatuses.reserved'),
            ready: t('inventory.reservationStatuses.ready'),
            collected: t('inventory.reservationStatuses.collected'),
            cancelled: t('inventory.reservationStatuses.cancelled'),
        };
        return map[status.toLowerCase()] || status;
    };
    const [data, setData] = (0, ui.useState)(null);
    const [loading, setLoading] = (0, ui.useState)(true);
    const [error, setError] = (0, ui.useState)(null);
    const [isListingModalOpen, setIsListingModalOpen] = (0, ui.useState)(false);
    const [listingStep, setListingStep] = (0, ui.useState)(1);
    const [editingFarmId, setEditingFarmId] = (0, ui.useState)(null);
    const [listingSubmitting, setListingSubmitting] = (0, ui.useState)(false);
    const [listingFormError, setListingFormError] = (0, ui.useState)(null);
    const [name, setName] = (0, ui.useState)('');
    const [place, setPlace] = (0, ui.useState)('');
    const [region, setRegion] = (0, ui.useState)('Maharashtra');
    const [farmStory, setFarmStory] = (0, ui.useState)('');
    const [farmActivities, setFarmActivities] = (0, ui.useState)('');
    const [farmMeals, setFarmMeals] = (0, ui.useState)('');
    const [farmRooms, setFarmRooms] = (0, ui.useState)('');
    const [priceRupees, setPriceRupees] = (0, ui.useState)(2500);
    const [allowsDayVisit, setAllowsDayVisit] = (0, ui.useState)(false);
    const [dayVisitPriceRupees, setDayVisitPriceRupees] = (0, ui.useState)(850);
    const [dayVisitStart, setDayVisitStart] = (0, ui.useState)('09:00');
    const [dayVisitEnd, setDayVisitEnd] = (0, ui.useState)('17:00');
    const [maxGuests, setMaxGuests] = (0, ui.useState)(4);
    const [hostName, setHostName] = (0, ui.useState)('');
    const [hostPhone, setHostPhone] = (0, ui.useState)('');
    const [landmarkNote, setLandmarkNote] = (0, ui.useState)('');
    const [directionsSteps, setDirectionsSteps] = (0, ui.useState)([
        'Take state highway towards village exit',
        'Follow hand-painted farm stay signboard at the crossroad',
    ]);
    const [landmarks, setLandmarks] = (0, ui.useState)([]);
    const [nearbyServices, setNearbyServices] = (0, ui.useState)({});
    const [selectedCropIds, setSelectedCropIds] = (0, ui.useState)([]);
    const [imageUrl, setImageUrl] = (0, ui.useState)('');
    const [galleryImages, setGalleryImages] = (0, ui.useState)([]);
    const [isUploadingImages, setIsUploadingImages] = (0, ui.useState)(false);
    const [lat, setLat] = (0, ui.useState)(17.0016);
    const [lng, setLng] = (0, ui.useState)(73.312);
    const [published, setPublished] = (0, ui.useState)(true);
    const [isProductModalOpen, setIsProductModalOpen] = (0, ui.useState)(false);
    const [productFarmId, setProductFarmId] = (0, ui.useState)('');
    const [productName, setProductName] = (0, ui.useState)('');
    const [productDetail, setProductDetail] = (0, ui.useState)('');
    const [productUnit, setProductUnit] = (0, ui.useState)('1 kg');
    const [productPriceRupees, setProductPriceRupees] = (0, ui.useState)(250);
    const [productStock, setProductStock] = (0, ui.useState)(20);
    const [productSubmitting, setProductSubmitting] = (0, ui.useState)(false);
    const [productError, setProductError] = (0, ui.useState)(null);
    const [showAllProducts, setShowAllProducts] = useExpandableList();
    const [showAllFarms, setShowAllFarms] = useExpandableList();
    const [showAllBookings, setShowAllBookings] = useExpandableList();
    const [viewMode, setViewMode] = (0, ui.useState)('farmer');
    const [touristData, setTouristData] = (0, ui.useState)(null);
    const [touristLoading, setTouristLoading] = (0, ui.useState)(false);
    const [touristError, setTouristError] = (0, ui.useState)(null);
    const [expandedBookingId, setExpandedBookingId] = (0, ui.useState)(null);
    const touristAbortControllerRef = (0, ui.useRef)(null);
    const touristDataRef = (0, ui.useRef)(touristData);
    touristDataRef.current = touristData;
    const lastMapInteractionRef = (0, ui.useRef)(0);
    const handleMapInteraction = (0, ui.useCallback)(() => {
        lastMapInteractionRef.current = Date.now();
    }, []);
    const loadTouristData = (0, ui.useCallback)(async (_isManualTrigger) => {
        if (touristAbortControllerRef.current) {
            touristAbortControllerRef.current.abort();
        }
        const controller = new AbortController();
        touristAbortControllerRef.current = controller;
        if (!touristDataRef.current) {
            setTouristLoading(true);
        }
        try {
            const res = await previewRequest('/api/tourist/bookings', {
                signal: controller.signal,
            });
            if (!res.ok) {
                throw new Error(`Failed to load tourist bookings (${res.status})`);
            }
            const json = await res.json();
            setTouristData(json);
            setTouristError(null);
            if (json.bookings?.length > 0) {
                setExpandedBookingId((prev) => prev || json.bookings[0].id);
            }
        }
        catch (e) {
            const err = e;
            if (err?.name === 'AbortError') {
                return;
            }
            console.error('Error fetching tourist bookings', e);
            if (!touristDataRef.current) {
                setTouristError(err?.message || 'Failed to load bookings');
            }
        }
        finally {
            if (touristAbortControllerRef.current === controller) {
                touristAbortControllerRef.current = null;
                setTouristLoading(false);
            }
        }
    }, []);
    const loadDashboardData = async () => {
        try {
            const res = await previewRequest('/api/farmer/overview');
            const json = await res.json();
            if (!res.ok) {
                if (res.status === 403) {
                    setViewMode('tourist');
                    setError(null);
                    await loadTouristData(false);
                    return;
                }
                setError(json.error || 'Failed to load dashboard');
                return;
            }
            setData(json);
            if (json.farms?.length > 0 && !productFarmId) {
                setProductFarmId(json.farms[0].id);
            }
            if (json.profile?.full_name && !hostName) {
                const hName = /jbehd/i.test(json.profile.full_name) ? 'Rajesh Patil' : json.profile.full_name;
                setHostName(hName);
            }
            if (json.profile?.phone && !hostPhone) {
                setHostPhone(json.profile.phone);
            }
            if (json.profile?.role === 'tourist') {
                setViewMode('tourist');
                await loadTouristData(false);
            }
            else {
                setViewMode('farmer');
            }
        }
        catch {
            setError('An error occurred while connecting to the dashboard service');
        }
        finally {
            setLoading(false);
        }
    };
    (0, ui.useEffect)(() => {
        return () => {
            if (touristAbortControllerRef.current) {
                touristAbortControllerRef.current.abort();
            }
        };
    }, []);
    (0, ui.useEffect)(() => {
        const isTouristParam = typeof window !== 'undefined' &&
            new URLSearchParams(window.location.search).get('view') === 'tourist';
        if (isTouristParam) {
            setViewMode('tourist');
            loadTouristData(false).finally(() => setLoading(false));
        }
        else {
            loadDashboardData();
        }
    }, [loadTouristData]);
    const composeFullDescription = () => {
        const sections = [
            farmStory.trim(),
            farmActivities.trim() ? `Crops & Activities: ${farmActivities.trim()}` : '',
            farmMeals.trim() ? `Meals & Food: ${farmMeals.trim()}` : '',
            farmRooms.trim() ? `Stay & Comfort: ${farmRooms.trim()}` : '',
        ].filter(Boolean);
        return sections.join('\n\n');
    };
    const parseExistingDescription = (raw) => {
        const text = (raw || '').trim();
        const actMatch = text.match(/Crops & Activities:\s*([^\n]+(?:\n(?!Meals & Food:|Stay & Comfort:)[^\n]+)*)/i);
        const mealMatch = text.match(/Meals & Food:\s*([^\n]+(?:\n(?!Stay & Comfort:)[^\n]+)*)/i);
        const roomMatch = text.match(/Stay & Comfort:\s*([\s\S]+)$/i);
        if (actMatch || mealMatch || roomMatch) {
            const storyPart = text.split(/Crops & Activities:|Meals & Food:|Stay & Comfort:/i)[0]?.trim() || '';
            return {
                story: storyPart,
                activities: actMatch?.[1]?.trim() || '',
                meals: mealMatch?.[1]?.trim() || '',
                rooms: roomMatch?.[1]?.trim() || '',
            };
        }
        return { story: text, activities: '', meals: '', rooms: '' };
    };
    const openCreateListing = () => {
        setEditingFarmId(null);
        setListingStep(1);
        setName('');
        setPlace('');
        setRegion('Maharashtra');
        setFarmStory('');
        setFarmActivities('');
        setFarmMeals('');
        setFarmRooms('');
        setPriceRupees(2500);
        setAllowsDayVisit(false);
        setDayVisitPriceRupees(850);
        setDayVisitStart('09:00');
        setDayVisitEnd('17:00');
        setMaxGuests(4);
        const initialHost = data?.profile?.full_name && !/jbehd/i.test(data.profile.full_name) ? data.profile.full_name : 'Rajesh Patil';
        setHostName(initialHost);
        setHostPhone(data?.profile?.phone || '+919800000002');
        setLandmarkNote('');
        setDirectionsSteps([
            'Take state highway towards village exit',
            'Follow hand-painted farm stay signboard at the crossroad',
        ]);
        setLandmarks([]);
        setNearbyServices({});
        setSelectedCropIds([]);
        setImageUrl('');
        setGalleryImages([]);
        setLat(17.0016);
        setLng(73.312);
        setPublished(true);
        setListingFormError(null);
        setIsListingModalOpen(true);
    };
    const openEditListing = (farm) => {
        setEditingFarmId(farm.id);
        setListingStep(1);
        setName(farm.name || '');
        setPlace(farm.place || '');
        setRegion(farm.region || 'Maharashtra');
        const parsedDesc = parseExistingDescription(farm.description || '');
        setFarmStory(parsedDesc.story);
        setFarmActivities(parsedDesc.activities);
        setFarmMeals(parsedDesc.meals);
        setFarmRooms(parsedDesc.rooms);
        setPriceRupees(farm.price_paise ? Math.round(Number(farm.price_paise) / 100) : 2000);
        setAllowsDayVisit(Boolean(farm.allows_day_visit));
        setDayVisitPriceRupees(farm.day_visit_price_paise ? Math.round(Number(farm.day_visit_price_paise) / 100) : 800);
        setDayVisitStart(farm.day_visit_start ? farm.day_visit_start.slice(0, 5) : '09:00');
        setDayVisitEnd(farm.day_visit_end ? farm.day_visit_end.slice(0, 5) : '17:00');
        setMaxGuests(farm.max_guests || 4);
        const editHost = farm.host_name && !/jbehd/i.test(farm.host_name)
            ? farm.host_name
            : (data?.profile?.full_name && !/jbehd/i.test(data.profile.full_name) ? data.profile.full_name : 'Rajesh Patil');
        setHostName(editHost);
        setHostPhone(farm.host_phone || data?.profile?.phone || '');
        setLandmarkNote(farm.landmark_note || '');
        setDirectionsSteps(Array.isArray(farm.directions_steps) && farm.directions_steps.length > 0
            ? farm.directions_steps
            : ['Take main road to the farm entrance gate']);
        setLandmarks(Array.isArray(farm.landmarks)
            ? farm.landmarks
            : Array.isArray(farm.raw?.landmarks)
                ? farm.raw.landmarks
                : []);
        setNearbyServices(farm.nearby_services || farm.nearbyServices || farm.raw?.nearby_services || {});
        const existingCropIds = farm.crops
            ? farm.crops.map((fc) => fc.crop?.id || fc.crop_id).filter(Boolean)
            : [];
        setSelectedCropIds(existingCropIds);
        const farmPrimaryImage = farm.image_url || '';
        setImageUrl(farmPrimaryImage);
        const existingImgs = Array.isArray(farm.images) && farm.images.length > 0
            ? farm.images
            : (farmPrimaryImage ? [farmPrimaryImage] : []);
        setGalleryImages(existingImgs);
        setLat(Number(farm.lat) || 17.0016);
        setLng(Number(farm.lng) || 73.312);
        setPublished(farm.published !== false);
        setListingFormError(null);
        setIsListingModalOpen(true);
    };
    const handleNextListingStep = () => {
        setListingFormError(null);
        if (listingStep === 1) {
            if (name.trim().length < 3 || !region.trim()) {
                setListingFormError(t('farmModal.step1Error'));
                return;
            }
            setListingStep(2);
            return;
        }
        if (listingStep === 2) {
            if (place.trim().length < 2 || !priceRupees || Number(priceRupees) <= 0 || maxGuests < 1) {
                setListingFormError(t('farmModal.step2Error'));
                return;
            }
            setListingStep(3);
            return;
        }
        if (listingStep === 3) {
            if (farmStory.trim().length < 8 ||
                farmActivities.trim().length < 5 ||
                farmMeals.trim().length < 5 ||
                farmRooms.trim().length < 5) {
                setListingFormError(t('farmModal.step3Error'));
                return;
            }
            setListingStep(4);
            return;
        }
        if (listingStep === 4) {
            if (galleryImages.length === 0) {
                setListingFormError(t('farmModal.step4Error'));
                return;
            }
            setListingStep(5);
        }
    };
    const compressImageFile = (file) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result;
            if (!dataUrl)
                return resolve('');
            const img = new Image();
            img.onload = () => {
                const maxWidth = 1200;
                const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                if (!ctx)
                    return resolve(dataUrl);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
            };
            img.onerror = () => resolve(dataUrl);
            img.src = dataUrl;
        };
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
    });
    const handleMultipleFilesUpload = async (e) => {
        const files = e.target.files;
        if (!files || files.length === 0)
            return;
        setIsUploadingImages(true);
        setListingFormError(null);
        try {
            const loadedDataUrls = (await Promise.all(Array.from(files).map(compressImageFile))).filter(Boolean);
            if (loadedDataUrls.length > 0) {
                setGalleryImages((prev) => {
                    const updated = [...prev, ...loadedDataUrls];
                    if (!imageUrl && updated.length > 0) {
                        setImageUrl(updated[0]);
                    }
                    return updated;
                });
            }
        }
        finally {
            setIsUploadingImages(false);
            e.target.value = '';
        }
    };
    const handleRemoveGalleryImage = (indexToRemove) => {
        setGalleryImages((prev) => {
            const updated = prev.filter((_, idx) => idx !== indexToRemove);
            if (imageUrl === prev[indexToRemove]) {
                setImageUrl(updated[0] || '');
            }
            return updated;
        });
    };
    const handleSaveListing = async (e) => {
        e.preventDefault();
        setListingFormError(null);
        if (landmarkNote.trim().length < 4) {
            setListingFormError(t('farmModal.step5LandmarkError'));
            return;
        }
        if (galleryImages.length === 0) {
            setListingFormError(t('farmModal.step4Error'));
            return;
        }
        setListingSubmitting(true);
        const cleanSteps = directionsSteps
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
        const cleanLandmarks = landmarks
            .filter((l) => l.name && l.name.trim().length > 0)
            .map((l) => ({
            name: l.name.trim(),
            type: l.type || 'town',
            note: l.note?.trim() || '',
            distance_km_to_farm: l.distance_km_to_farm === '' || l.distance_km_to_farm === null || l.distance_km_to_farm === undefined
                ? null
                : Number(l.distance_km_to_farm),
        }));
        const cleanNearbyServices = {
            fuel: nearbyServices.fuel?.name ? {
                name: nearbyServices.fuel.name.trim(),
                distance_km: Number(nearbyServices.fuel.distance_km) || 0,
                phone: nearbyServices.fuel.phone?.trim() || '',
            } : undefined,
            atm: nearbyServices.atm?.name ? {
                name: nearbyServices.atm.name.trim(),
                distance_km: Number(nearbyServices.atm.distance_km) || 0,
            } : undefined,
            pharmacy: nearbyServices.pharmacy?.name ? {
                name: nearbyServices.pharmacy.name.trim(),
                distance_km: Number(nearbyServices.pharmacy.distance_km) || 0,
                phone: nearbyServices.pharmacy.phone?.trim() || '',
            } : undefined,
            grocery: nearbyServices.grocery?.name ? {
                name: nearbyServices.grocery.name.trim(),
                distance_km: Number(nearbyServices.grocery.distance_km) || 0,
            } : undefined,
            hospital: nearbyServices.hospital?.name ? {
                name: nearbyServices.hospital.name.trim(),
                distance_km: Number(nearbyServices.hospital.distance_km) || 0,
                phone: nearbyServices.hospital.phone?.trim() || '',
            } : undefined,
            police: nearbyServices.police?.name ? {
                name: nearbyServices.police.name.trim(),
                distance_km: Number(nearbyServices.police.distance_km) || 0,
                phone: nearbyServices.police.phone?.trim() || '',
            } : undefined,
        };
        const effectiveImageUrl = imageUrl.trim() || galleryImages[0];
        const cleanGallery = Array.from(new Set([effectiveImageUrl, ...galleryImages].filter(Boolean)));
        const composedDescription = composeFullDescription();
        const payload = {
            name: name.trim(),
            place: place.trim(),
            region: region.trim(),
            description: composedDescription,
            pricePaise: Math.round(Number(priceRupees || 0) * 100),
            allowsDayVisit,
            dayVisitPricePaise: allowsDayVisit && dayVisitPriceRupees ? Math.round(Number(dayVisitPriceRupees) * 100) : null,
            dayVisitStart: allowsDayVisit ? dayVisitStart : null,
            dayVisitEnd: allowsDayVisit ? dayVisitEnd : null,
            maxGuests: Number(maxGuests),
            tags: [],
            hostName: hostName.trim(),
            hostPhone: hostPhone.trim(),
            landmarkNote: landmarkNote.trim(),
            directionsSteps: cleanSteps,
            landmarks: cleanLandmarks,
            nearbyServices: cleanNearbyServices,
            cropIds: selectedCropIds,
            imageUrl: effectiveImageUrl,
            images: cleanGallery,
            lat: Number(lat),
            lng: Number(lng),
            published,
        };
        try {
            const url = editingFarmId
                ? `/api/farmer/farms/${editingFarmId}`
                : '/api/farmer/farms';
            const method = editingFarmId ? 'PUT' : 'POST';
            const res = await previewRequest(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok) {
                setListingFormError(json.error || 'Failed to save listing');
                return;
            }
            setIsListingModalOpen(false);
            loadDashboardData();
        }
        catch {
            setListingFormError('Network error saving listing');
        }
        finally {
            setListingSubmitting(false);
        }
    };
    const handleTogglePublish = async (farmId, currentPublished) => {
        try {
            const res = await previewRequest(`/api/farmer/farms/${farmId}/publish`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ published: !currentPublished }),
            });
            if (res.ok) {
                loadDashboardData();
            }
        }
        catch (e) {
            console.error('Error toggling published status', e);
        }
    };
    const handleDeleteFarm = async (farmId, farmName) => {
        if (!confirm(t('listings.confirmDelete', { name: farmName }))) {
            return;
        }
        try {
            const res = await previewRequest(`/api/farmer/farms/${farmId}`, { method: 'DELETE' });
            if (res.ok) {
                loadDashboardData();
            }
        }
        catch (e) {
            console.error('Error deleting listing', e);
        }
    };
    const handleBookingAction = async (bookingId, status) => {
        try {
            const res = await previewRequest(`/api/farmer/bookings/${bookingId}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                loadDashboardData();
            }
        }
        catch (e) {
            console.error('Error updating booking status', e);
        }
    };
    const handleStockUpdate = async (productId, currentStock, delta) => {
        const newStock = Math.max(0, currentStock + delta);
        try {
            const res = await previewRequest(`/api/farmer/products/${productId}/stock`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: newStock }),
            });
            if (res.ok) {
                setData((prev) => {
                    if (!prev)
                        return prev;
                    return {
                        ...prev,
                        products: prev.products.map((p) => p.id === productId ? { ...p, stock: newStock } : p),
                    };
                });
            }
        }
        catch (e) {
            console.error('Error updating stock', e);
        }
    };
    const handleReservationStatus = async (reservationId, status) => {
        try {
            const res = await previewRequest(`/api/farmer/reservations/${reservationId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                loadDashboardData();
            }
        }
        catch (e) {
            console.error('Error updating reservation status', e);
        }
    };
    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setProductError(null);
        setProductSubmitting(true);
        try {
            const res = await previewRequest('/api/farmer/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    farmId: productFarmId,
                    name: productName.trim(),
                    detail: productDetail.trim(),
                    unit: productUnit.trim(),
                    pricePaise: Math.round(Number(productPriceRupees || 0) * 100),
                    stock: Number(productStock),
                    inSeasonMonths: [],
                }),
            });
            const json = await res.json();
            if (!res.ok) {
                setProductError(json.error || 'Failed to add product');
                return;
            }
            setIsProductModalOpen(false);
            setProductName('');
            setProductDetail('');
            loadDashboardData();
        }
        catch {
            setProductError('Network error adding product');
        }
        finally {
            setProductSubmitting(false);
        }
    };
    if (loading)
        return h(loading_1.default, null);
    if (viewMode !== 'tourist' && error && !data) {
        return (h("section", { className: "dashboard-page", style: { textAlign: 'center', padding: '80px 20px' } },
            h("p", { className: "section-kicker", style: { color: '#b33939' } }, t('portalError')),
            h("h2", null, t('unableToLoad')),
            h("p", { className: "muted", style: { maxWidth: '420px', margin: '10px auto 24px', lineHeight: 1.6 } }, error),
            h("button", { type: "button", onClick: () => {
                    setLoading(true);
                    setError(null);
                    loadDashboardData();
                }, className: "outline-btn", style: { padding: '10px 20px', fontSize: '12px' } }, t('retryConnection'))));
    }
    const rawFarmerName = data?.profile?.full_name?.trim() || '';
    const farmerName = (!rawFarmerName || /jbehd/i.test(rawFarmerName)) ? 'Rajesh Patil' : rawFarmerName;
    const farms = data?.farms || [];
    const INITIAL_FARM_LIMIT = 4;
    const displayedFarms = showAllFarms ? farms : farms.slice(0, INITIAL_FARM_LIMIT);
    const hasMoreFarms = farms.length > INITIAL_FARM_LIMIT;
    const bookings = data?.bookings || [];
    const INITIAL_BOOKING_LIMIT = 4;
    const displayedBookings = showAllBookings ? bookings : bookings.slice(0, INITIAL_BOOKING_LIMIT);
    const hasMoreBookings = bookings.length > INITIAL_BOOKING_LIMIT;
    const products = data?.products || [];
    const INITIAL_PRODUCT_LIMIT = 6;
    const displayedProducts = showAllProducts ? products : products.slice(0, INITIAL_PRODUCT_LIMIT);
    const hasMoreProducts = products.length > INITIAL_PRODUCT_LIMIT;
    const reservations = data?.reservations || [];
    const availableCrops = data?.availableCrops || [];
    const stats = data?.stats || {
        upcomingGuests: 0,
        thisMonthEarningsPaise: 0,
        newProduceOrders: 0,
    };
    const isTouristRole = touristData?.profile?.role === 'tourist' || data?.profile?.role === 'tourist';
    return (h("section", { className: "dashboard-page" },
        viewMode === 'tourist' ? (h("div", null,
            h("div", { className: "dashboard-head", style: { marginBottom: '28px' } },
                h("div", null,
                    h("p", { className: "section-kicker" }, t('tourist.portalKicker')),
                    h("h1", null, t('tourist.heading')),
                    h("p", null, t('tourist.subhead'))),
                h("div", { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' } },
                    h(link_1.default, { className: "primary-btn", href: "/explore", style: { textDecoration: 'none' } }, t('tourist.exploreMore')))),
            touristLoading && !touristData ? (h(LoadingSkeleton_1.ListSkeleton, { label: t('tourist.loadingBookings') })) : touristError && !touristData ? (h("div", { style: { textAlign: 'center', padding: '60px 20px', background: '#fff', border: '1px solid var(--line)' } },
                h("p", { className: "section-kicker", style: { color: '#b33939' } }, t('portalError')),
                h("h2", null, t('unableToLoad')),
                h("p", { className: "muted", style: { maxWidth: '420px', margin: '10px auto 24px', lineHeight: 1.6 } }, touristError),
                h("button", { type: "button", onClick: () => loadTouristData(false), className: "outline-btn", style: { padding: '10px 20px', fontSize: '12px' } }, t('retryConnection')))) : !touristData?.bookings || touristData.bookings.length === 0 ? (h("div", { style: { textAlign: 'center', padding: '60px 20px', background: '#fff', border: '1px solid var(--line)' } },
                h("p", { style: { fontSize: '15px', color: 'var(--ink)', marginBottom: '8px' } }, t('tourist.emptyHeading')),
                h("p", { className: "muted", style: { marginBottom: '20px' } }, t('tourist.emptySubhead')),
                h(link_1.default, { className: "primary-btn", href: "/explore", style: { textDecoration: 'none' } }, t('tourist.browseStays')))) : (h("div", { style: { display: 'flex', flexDirection: 'column', gap: '32px' } }, touristData.bookings.map((booking) => {
                const farm = booking.farm || {};
                const checkInDate = booking.check_in;
                const isPending = booking.status === 'pending';
                const reservations = booking.reservations || [];
                return (h("div", { className:"trip-card", key: booking.id, style: {
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        padding: '28px',
                    } },
                    h("div", { style: {
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            borderBottom: '1px solid var(--line)',
                            paddingBottom: '16px',
                            marginBottom: '16px',
                            flexWrap: 'wrap',
                            gap: '12px',
                        } },
                        h(link_1.default,{href:`/farms/${farm.slug}`,className:"trip-photo"},
                            h(PortalPhoto,{farm})),
                        h("div", {style:{flex:'1 1 220px'}},
                            h("div", { style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' } },
                                h("span", { className: `booking-status ${isPending ? 'pending' : ''}`, style: { textTransform: 'uppercase', fontSize: '10px', fontWeight: 800 } }, getStatusLabel(booking.status)),
                                h("span", { style: { fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.5px' } }, t('tourist.ref', { id: booking.id }))),
                            h("h2", { style: { fontSize: '24px', letterSpacing: '-0.5px', margin: '4px 0' } }, farm.name || 'Farm Stay'),
                            h("p", { className: "muted", style: { margin: '4px 0 0' } },
                                h(lucide_ui.MapPin, { size: 13 }),
                                " ",
                                farm.place || 'Rural district',
                                farm.region && !farm.place?.includes(farm.region) ? ' · '+farm.region : '')),
                        h("div", { style: { textAlign: 'right' } },
                            h("strong", { style: { fontSize: '20px', color: 'var(--ink)' } }, (0, money_1.formatRupees)(booking.total_paise, locale)),
                            h("small", { style: { display: 'block', fontSize: '11px', color: 'var(--muted)', marginTop: '2px' } },
                                booking.visit_type === 'day' ? t('bookings.dayVisit') : t('bookings.nightCount', { count: booking.nights }),
                                " \u00B7 ",
                                t('bookings.guestCount', { count: booking.guests })),
                            booking.check_in && (h("small", { style: { display: 'block', fontSize: '11px', color: 'var(--forest)', fontWeight: 700, marginTop: '2px' } }, t('tourist.arrival', {
                                date: new Date(booking.check_in+'T12:00:00').toLocaleDateString(locale, {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                }),
                            }))))),
                    reservations.length > 0 && (h("div", { style: {
                            background: 'var(--cream)',
                            border: '1px solid var(--line)',
                            padding: '12px 16px',
                            marginBottom: '20px',
                        } },
                        h("span", { style: { fontSize: '11px', fontWeight: 700, color: 'var(--forest)', textTransform: 'uppercase', letterSpacing: '0.8px' } }, t('tourist.reservedProducts', { count: reservations.length })),
                        h("ul", { style: { margin: '6px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#53685d' } }, reservations.map((res) => (h("li", { key: res.id },
                            h("strong", null, res.product?.name),
                            " \u00D7 ",
                            res.qty,
                            " (",
                            res.product?.unit,
                            ") \u2014 ",
                            (0, money_1.formatRupees)((res.product?.price_paise || 0) * res.qty, locale),
                            " \u00B7 ",
                            t('tourist.status', { status: getReservationStatusLabel(res.status) }))))))),
                    h("details", { className: "tourist-travel-map-collapsible", onToggle: handleMapInteraction, style: {
                            marginTop: '16px',
                            border: '1px solid var(--line)',
                            background: '#ffffff',
                        } },
                        h("summary", { style: {
                                padding: '12px 16px',
                                fontWeight: 700,
                                fontSize: '13px',
                                color: 'var(--forest)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'var(--cream)',
                                userSelect: 'none',
                            } },
                            h(lucide_ui.Compass, { size: 14 }),
                            h("span", null, t('tourist.travelMapDirections')),
                            h("span", { style: {
                                    fontSize: '11px',
                                    color: 'var(--muted)',
                                    fontWeight: 400,
                                    marginLeft: 'auto',
                                } }, t('tourist.tapToViewRoute'))),
                        h("div", { style: { padding: '14px' } },
                            h(TripMap, { key: `trip-map-${booking.id}`, farm: farm, bookingId: booking.id, guestName: booking.guest_name || touristData?.profile?.full_name || 'Guest Traveller', checkInDate: checkInDate, visitType: booking.visit_type, guests: booking.guests, bookingStatus: booking.status, reservations: reservations, onInteraction: handleMapInteraction })))));
            }))))) : (h(Fragment, null,
            h("div", { className: "dashboard-head flex-wrap" },
                h("div", { className: "min-w-0 max-w-full flex-auto" },
                    h("p", { className: "section-kicker" }, t('farmerPortal')),
                    h("h1", { style: { wordBreak: 'break-word' } }, t('greeting', { name: farmerName })),
                    h("p", null, t('subtitle'))),
                h("div", { className: "dashboard-head-actions max-w-full shrink-0", style: {
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                    } },
                    h(TelegramConnect_1.TelegramConnect, { compact: true, showDisconnect: true, role: "farmer" }),
                    h("button", { className: "primary-btn h-11", type: "button", onClick: openCreateListing, style: { whiteSpace: 'nowrap', borderRadius: '10px' } },
                        h("span", null, "+"),
                        " ",
                        t('addNewListing')))),
            h("div", { className: "dashboard-stats" },
                h("div", null,
                    h("span", { className: "stat-icon green" },
                        h(lucide_ui.ClipboardList, { size: 19 })),
                    h("span", null,
                        h("strong", null, stats.upcomingGuests),
                        h("small", null, t('stats.upcomingGuests'))),
                    h("b", null, t('stats.active'))),
                h("div", null,
                    h("span", { className: "stat-icon yellow" },
                        h(lucide_ui.CalendarDays, { size: 19 })),
                    h("span", null,
                        h("strong", null, (0, money_1.formatRupees)(stats.thisMonthEarningsPaise, locale)),
                        h("small", null, t('stats.monthEarnings'))),
                    h("b", null, t('stats.direct'))),
                h("div", null,
                    h("span", { className: "stat-icon blue" },
                        h(lucide_ui.ShoppingBasket, { size: 19 })),
                    h("span", null,
                        h("strong", null, stats.newProduceOrders),
                        h("small", null, t('stats.newOrders'))),
                    h("b", null, t('stats.pickup')))),
            h("div", { className: "dashboard-grid items-start" },
                h("div", { className: "dashboard-panel" },
                    h("div", { className: "panel-title" },
                        h("div", null,
                            h("p", { className: "section-kicker" }, t('listings.kicker', { count: farms.length })),
                            h("h2", null, t('listings.heading'))),
                        h("button", { className: "text-btn", type: "button", onClick: openCreateListing }, t('listings.newStay'))),
                    farms.length === 0 ? (h("p", { style: { color: 'var(--muted)', fontSize: '13px', margin: '20px 0' } }, t('listings.empty'))) : (h(Fragment, null,
                        displayedFarms.map((farm) => {
                            const isPub = farm.published !== false;
                            return (h("div", { className: "listing-row", key: farm.id },
                                h(PortalPhoto,{farm}),
                                h("div", { style: { flex: 1, minWidth: 0 } },
                                    h("h3", { style: { margin: '0 0 2px' } },
                                        h(link_1.default, { href: `/farms/${farm.slug}`, style: { color: 'inherit', textDecoration: 'none' } }, farm.name)),
                                    h("p", { style: { margin: '0 0 4px' } },
                                        farm.place,
                                        " \u00B7 ",
                                        t('listings.guestsMax', { count: farm.max_guests })),
                                    h("div", { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
                                        h("span", { className: "status-pill", style: {
                                                background: isPub ? '#e4f0e1' : '#f0f0f0',
                                                color: isPub ? 'var(--forest)' : 'var(--muted)',
                                            } }, isPub ? t('listings.published') : t('listings.unpublished')),
                                        farm.allows_day_visit && (h("span", { className: "status-pill", style: { background: '#e8f0fe', color: '#1a56db' } }, t('listings.dayVisits'))))),
                                h("strong", null,
                                    (0, money_1.formatRupees)(farm.price_paise, locale),
                                    h("small", null, t('listings.perGuest'))),
                                h("div", { style: { display: 'flex', gap: '4px', alignItems: 'center' } },
                                    h("button", { className: "icon-only", title: isPub ? t('listings.unpublishAction') : t('listings.publishAction'), onClick: () => handleTogglePublish(farm.id, isPub), type: "button", style: { padding: '6px', cursor: 'pointer' } }, isPub ? h(lucide_ui.Eye, { size: 15 }) : h(lucide_ui.EyeOff, { size: 15 })),
                                    h("button", { className: "icon-only", title: t('listings.editAction'), onClick: () => openEditListing(farm), type: "button", style: { padding: '6px', cursor: 'pointer' } },
                                        h(lucide_ui.Edit3, { size: 15 })),
                                    h("button", { className: "icon-only", title: t('listings.deleteAction'), onClick: () => handleDeleteFarm(farm.id, farm.name), type: "button", style: { padding: '6px', cursor: 'pointer', color: '#c0392b' } },
                                        h(lucide_ui.Trash2, { size: 15 })))));
                        }),
                        hasMoreFarms && (h("button", { type: "button", className: "dashboard-view-more-btn", onClick: () => setShowAllFarms((prev) => !prev), "aria-expanded": showAllFarms },
                            h("span", null, showAllFarms
                                ? t('listings.showLess')
                                : t('listings.viewMore', { count: farms.length - INITIAL_FARM_LIMIT })),
                            showAllFarms ? h(lucide_ui.ChevronUp, { size: 16 }) : h(lucide_ui.ChevronDown, { size: 16 })))))),
                h("div", { className: "dashboard-panel" },
                    h("div", { className: "panel-title" },
                        h("div", null,
                            h("p", { className: "section-kicker" }, t('bookings.kicker', { count: bookings.length })),
                            h("h2", null, t('bookings.heading'))),
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('bookings.subhead'))),
                    bookings.length === 0 ? (h("p", { style: { color: 'var(--muted)', fontSize: '13px', margin: '20px 0' } }, t('bookings.empty'))) : (h(Fragment, null,
                        displayedBookings.map((booking) => {
                            const dateObj = booking.check_in ? new Date(booking.check_in) : new Date();
                            const dayStr = dateObj.toLocaleDateString(locale, { day: 'numeric' });
                            const monthStr = dateObj
                                .toLocaleDateString(locale, { month: 'short' })
                                .toUpperCase();
                            const isPending = booking.status === 'pending';
                            const isConfirmed = booking.status === 'confirmed';
                            return (h("div", { className: "visitor-row", key: booking.id },
                                h("div", { style: { flex: 1, minWidth: 0 } },
                                    h("div", { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
                                        h("span", { className: "date-badge" },
                                            h("b", null, dayStr),
                                            " ",
                                            monthStr),
                                        h("h3", { style: { margin: 0, fontSize: '12.5px', fontWeight: 600, color: 'var(--ink)' } }, booking.tourist?.full_name || 'Guest'),
                                        h("span", { style: { color: 'var(--muted)', fontSize: '12px' } }, "\u00B7"),
                                        h("span", { style: { fontSize: '12px', color: 'var(--forest)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, booking.farm?.name || 'Stay')),
                                    h("div", { style: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', marginTop: '3px' } },
                                        h("span", null, t('bookings.total', { total: (0, money_1.formatRupees)(booking.total_paise, locale) })),
                                        booking.tourist?.phone && h("span", null,
                                            "\u00B7 ",
                                            booking.tourist.phone))),
                                h("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 } },
                                    h("span", { className: `booking-status ${isPending ? 'pending' : ''}`, style: {
                                            background: isConfirmed ? '#e4f0e1' : isPending ? '#fff1dd' : '#f0f0f0',
                                            color: isConfirmed ? 'var(--forest)' : isPending ? '#a86f27' : 'var(--muted)',
                                        } }, getStatusLabel(booking.status)),
                                    isPending && (h("div", { style: { display: 'flex', gap: '5px' } },
                                        h("button", { type: "button", onClick: () => handleBookingAction(booking.id, 'confirmed'), style: {
                                                padding: '5px 10px',
                                                background: 'var(--forest)',
                                                color: '#ffffff',
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                borderRadius: '8px',
                                            } }, t('bookings.confirm')),
                                        h("button", { type: "button", onClick: () => handleBookingAction(booking.id, 'declined'), style: {
                                                padding: '5px 10px',
                                                background: '#f8d7da',
                                                color: '#842029',
                                                fontSize: '11px',
                                                fontWeight: 700,
                                                borderRadius: '8px',
                                            } }, t('bookings.decline')))))));
                        }),
                        hasMoreBookings && (h("button", { type: "button", className: "dashboard-view-more-btn", onClick: () => setShowAllBookings((prev) => !prev), "aria-expanded": showAllBookings },
                            h("span", null, showAllBookings
                                ? t('bookings.showLess')
                                : t('bookings.viewMore', { count: bookings.length - INITIAL_BOOKING_LIMIT })),
                            showAllBookings ? h(lucide_ui.ChevronUp, { size: 16 }) : h(lucide_ui.ChevronDown, { size: 16 }))))))),
            h("div", { className: "inventory-panel", style: { marginTop: '24px' } },
                h("div", { className: "panel-title" },
                    h("div", null,
                        h("p", { className: "section-kicker" }, products.length > 0 ? t('inventory.kicker', { count: products.length }) : t('inventory.kickerEmpty')),
                        h("h2", null, t('inventory.heading'))),
                    h("div", { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                        hasMoreProducts && (h("button", { className: "outline-btn", type: "button", onClick: () => setShowAllProducts((prev) => !prev), style: { fontSize: '12px' } }, showAllProducts ? t('inventory.showLess') : t('inventory.viewAll', { count: products.length }))),
                        h("button", { className: "outline-btn", type: "button", onClick: () => setIsProductModalOpen(true) }, t('inventory.addProduct')))),
                products.length === 0 ? (h("p", { style: { color: 'var(--muted)', fontSize: '13px', margin: '20px 0' } }, t('inventory.empty'))) : (h(Fragment, null,
                    h("div", { className: "inventory-grid" }, displayedProducts.map((item) => {
                        const stockPct = Math.min(100, Math.round((item.stock / 50) * 100));
                        const isLow = item.stock <= 5;
                        return (h("div", { key: item.id, style: { position: 'relative' } },
                            h("span", null, item.name),
                            h("strong", null,
                                item.stock,
                                " ",
                                h("small", null, item.unit)),
                            h("div", { className: "progress" },
                                h("i", { style: { width: `${stockPct}%` } })),
                            h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' } },
                                h("em", { className: isLow ? 'low' : '' },
                                    isLow ? t('inventory.lowStock') : t('inventory.inStock'),
                                    " \u00B7 ",
                                    (0, money_1.formatRupees)(item.price_paise, locale)),
                                h("div", { style: { display: 'flex', gap: '3px' } },
                                    h("button", { type: "button", "aria-label": t('inventory.decreaseStock'), onClick: () => handleStockUpdate(item.id, item.stock, -1), style: {
                                            background: 'var(--mint)',
                                            color: 'var(--forest)',
                                            width: '24px',
                                            height: '24px',
                                            fontWeight: 800,
                                            fontSize: '13px',
                                            borderRadius: '7px',
                                            lineHeight: 1,
                                        } }, "-"),
                                    h("button", { type: "button", "aria-label": t('inventory.increaseStock'), onClick: () => handleStockUpdate(item.id, item.stock, 1), style: {
                                            background: 'var(--forest)',
                                            color: '#ffffff',
                                            width: '24px',
                                            height: '24px',
                                            fontWeight: 800,
                                            fontSize: '13px',
                                            borderRadius: '7px',
                                            lineHeight: 1,
                                        } }, "+")))));
                    })),
                    hasMoreProducts && (h("div", { style: {
                            textAlign: 'center',
                            marginTop: '18px',
                            paddingTop: '16px',
                            borderTop: '1px solid var(--line)',
                        } },
                        h("button", { type: "button", onClick: () => setShowAllProducts((prev) => !prev), className: "outline-btn", style: {
                                fontSize: '12px',
                                padding: '8px 20px',
                                cursor: 'pointer',
                                background: '#ffffff',
                            } }, showAllProducts
                            ? t('inventory.showLess')
                            : t('inventory.viewAll', { count: products.length })))))),
                reservations.length > 0 && (h("div", { style: { marginTop: '28px', borderTop: '1px solid var(--line)', paddingTop: '20px' } },
                    h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' } },
                        h("div", null,
                            h("p", { className: "section-kicker", style: { margin: '0 0 2px' } }, t('inventory.pickupBasketKicker')),
                            h("h3", { style: { fontSize: '16px', fontWeight: 800, margin: 0, color: 'var(--ink)' } }, t('inventory.reservationsHeading', { count: reservations.length }))),
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('inventory.payUponCollection'))),
                    h("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' } }, reservations.map((res) => (h("div", { key: res.id, style: {
                            border: '1px solid var(--line)',
                            borderRadius: '14px',
                            background: '#ffffff',
                            padding: '14px 16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                        } },
                        h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'start' } },
                            h("div", null,
                                h("strong", { style: { fontSize: '13px', color: 'var(--ink)' } }, res.product?.name || 'Produce item'),
                                h("div", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('inventory.reservedBy', { qty: res.qty, name: res.tourist?.full_name || 'Guest' }))),
                            h("span", { className: "status-pill", style: {
                                    background: res.status === 'collected'
                                        ? '#e4f0e1'
                                        : res.status === 'ready'
                                            ? '#dcebd4'
                                            : '#fff1dd',
                                    color: res.status === 'collected'
                                        ? 'var(--forest)'
                                        : res.status === 'ready'
                                            ? 'var(--forest)'
                                            : '#a86f27',
                                } }, getReservationStatusLabel(res.status))),
                        h("div", { style: { display: 'flex', gap: '6px', marginTop: '6px' } },
                            res.status === 'reserved' && (h("button", { type: "button", onClick: () => handleReservationStatus(res.id, 'ready'), style: {
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: 'var(--forest)',
                                    background: 'var(--mint)',
                                    padding: '5px 10px',
                                    border: '1px solid #c2d6be',
                                    borderRadius: '8px',
                                } }, t('inventory.markReady'))),
                            res.status === 'ready' && (h("button", { type: "button", onClick: () => handleReservationStatus(res.id, 'collected'), style: {
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: '#ffffff',
                                    background: 'var(--forest)',
                                    padding: '5px 10px',
                                    borderRadius: '8px',
                                } }, t('inventory.markCollected'))))))))))))),
        h(FarmListingModal_1.FarmListingModal, { isOpen: isListingModalOpen, onClose: () => setIsListingModalOpen(false), editingFarmId: editingFarmId, listingStep: listingStep, setListingStep: setListingStep, onNextStep: handleNextListingStep, onSubmit: handleSaveListing, listingSubmitting: listingSubmitting, listingFormError: listingFormError, name: name, setName: setName, region: region, setRegion: setRegion, place: place, setPlace: setPlace, priceRupees: priceRupees, setPriceRupees: setPriceRupees, maxGuests: maxGuests, setMaxGuests: setMaxGuests, allowsDayVisit: allowsDayVisit, setAllowsDayVisit: setAllowsDayVisit, dayVisitPriceRupees: dayVisitPriceRupees, setDayVisitPriceRupees: setDayVisitPriceRupees, dayVisitStart: dayVisitStart, setDayVisitStart: setDayVisitStart, dayVisitEnd: dayVisitEnd, setDayVisitEnd: setDayVisitEnd, hostName: hostName || farmerName, farmStory: farmStory, setFarmStory: setFarmStory, farmActivities: farmActivities, setFarmActivities: setFarmActivities, farmMeals: farmMeals, setFarmMeals: setFarmMeals, farmRooms: farmRooms, setFarmRooms: setFarmRooms, availableCrops: availableCrops, selectedCropIds: selectedCropIds, setSelectedCropIds: setSelectedCropIds, imageUrl: imageUrl, setImageUrl: setImageUrl, galleryImages: galleryImages, isUploadingImages: isUploadingImages, onMultipleFilesUpload: handleMultipleFilesUpload, onRemoveGalleryImage: handleRemoveGalleryImage, lat: lat, lng: lng, onLocationChange: (newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
            }, landmarkNote: landmarkNote, setLandmarkNote: setLandmarkNote, directionsSteps: directionsSteps, setDirectionsSteps: setDirectionsSteps, landmarks: landmarks, setLandmarks: setLandmarks, nearbyServices: nearbyServices, setNearbyServices: setNearbyServices, published: published, setPublished: setPublished }),
        isProductModalOpen && (h("div", { role: "dialog", "aria-modal": "true", style: {
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 35, 27, 0.62)',
                backdropFilter: 'blur(6px)',
                zIndex: 10000,
                display: 'grid',
                placeItems: 'center',
                padding: '20px',
            } },
            h("div", { style: {
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    borderRadius: '20px',
                    maxWidth: '460px',
                    width: '100%',
                    padding: '26px 24px',
                    boxShadow: '0 24px 60px rgba(15, 35, 27, 0.24)',
                    position: 'relative',
                } },
                h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' } },
                    h("div", null,
                        h("p", { className: "section-kicker", style: { margin: '0 0 2px' } }, t('productModal.kicker')),
                        h("h3", { style: { fontSize: '19px', fontWeight: 800, margin: 0, color: 'var(--ink)' } }, t('productModal.heading'))),
                    h("button", { type: "button", onClick: () => setIsProductModalOpen(false), "aria-label": t('farmModal.close'), style: {
                            width: '32px',
                            height: '32px',
                            borderRadius: '999px',
                            background: '#f3f6f1',
                            color: 'var(--muted)',
                            display: 'grid',
                            placeItems: 'center',
                        } },
                        h(lucide_ui.X, { size: 17 }))),
                productError && (h("div", { style: {
                        background: '#fdf2f2',
                        border: '1px solid #f2c8c8',
                        borderRadius: '12px',
                        color: '#992222',
                        padding: '9px 12px',
                        fontSize: '12px',
                        marginBottom: '14px',
                    } }, productError)),
                h("form", { onSubmit: handleCreateProduct },
                    farms.length > 1 && (h("label", { style: { display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' } },
                        t('productModal.pickupFarm'),
                        h("select", { value: productFarmId, onChange: (e) => setProductFarmId(e.target.value), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px', background: '#fff' } }, farms.map((f) => (h("option", { key: f.id, value: f.id }, f.name)))))),
                    h("label", { style: { display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' } },
                        t('productModal.nameLabel'),
                        h("input", { required: true, type: "text", value: productName, onChange: (e) => setProductName(e.target.value), placeholder: t('productModal.namePlaceholder'), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' } })),
                    h("label", { style: { display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' } },
                        t('productModal.detailLabel'),
                        h("input", { type: "text", value: productDetail, onChange: (e) => setProductDetail(e.target.value), placeholder: t('productModal.detailPlaceholder'), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' } })),
                    h("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' } },
                        h("label", { style: { fontSize: '12px', fontWeight: 600, color: 'var(--muted)' } },
                            t('productModal.unitLabel'),
                            h("input", { required: true, type: "text", value: productUnit, onChange: (e) => setProductUnit(e.target.value), placeholder: t('productModal.unitPlaceholder'), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' } })),
                        h("label", { style: { fontSize: '12px', fontWeight: 600, color: 'var(--muted)' } },
                            t('productModal.priceLabel'),
                            h("div", { style: { position: 'relative', display: 'flex', alignItems: 'center', marginTop: '5px' } },
                                h("span", { style: { position: 'absolute', left: '11px', color: 'var(--forest)', fontWeight: 700, fontSize: '13px', pointerEvents: 'none' } }, "\u20B9"),
                                h("input", { required: true, type: "number", min: 1, value: productPriceRupees, onChange: (e) => setProductPriceRupees(e.target.value === '' ? '' : Number(e.target.value)), placeholder: t('productModal.pricePlaceholder'), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px 9px 25px', fontSize: '13px' } })))),
                    h("label", { style: { display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '18px' } },
                        t('productModal.stockLabel'),
                        h("input", { required: true, type: "number", min: 0, value: productStock, onChange: (e) => setProductStock(Number(e.target.value)), style: { width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' } })),
                    h("button", { type: "submit", disabled: productSubmitting, className: "primary-btn", style: { width: '100%', padding: '11px', fontSize: '13px', borderRadius: '10px' } }, productSubmitting ? t('productModal.saving') : t('productModal.submit'))))))));
}
});
