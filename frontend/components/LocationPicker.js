define('components/LocationPicker', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationPicker = LocationPicker;
const ui = require('ui');
const i18n = require('translations');
function LocationPicker({ lat, lng, onChange }) {
    const t = (0, i18n.useTranslations)('locationPicker');
    const mapContainerRef = (0, ui.useRef)(null);
    const mapInstanceRef = (0, ui.useRef)(null);
    const markerRef = (0, ui.useRef)(null);
    (0, ui.useEffect)(() => {
        if (!mapContainerRef.current)
            return;
        let isMounted = true;
        Promise.resolve().then(() => require('leaflet')).then((L) => {
            if (!isMounted || !mapContainerRef.current)
                return;
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
            const initialLat = lat || 18.5204;
            const initialLng = lng || 73.8567;
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            });
            const map = L.map(mapContainerRef.current).setView([initialLat, initialLng], lat && lng ? 11 : 7);
            mapInstanceRef.current = map;
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors',
                maxZoom: 18,
            }).addTo(map);
            const marker = L.marker([initialLat, initialLng], {
                draggable: true,
            }).addTo(map);
            markerRef.current = marker;
            marker.on('dragend', () => {
                const pos = marker.getLatLng();
                const newLat = Math.round(pos.lat * 1000000) / 1000000;
                const newLng = Math.round(pos.lng * 1000000) / 1000000;
                onChange(newLat, newLng);
            });
            map.on('click', (e) => {
                const clickLat = Math.round(e.latlng.lat * 1000000) / 1000000;
                const clickLng = Math.round(e.latlng.lng * 1000000) / 1000000;
                marker.setLatLng([clickLat, clickLng]);
                onChange(clickLat, clickLng);
            });
            const t1 = setTimeout(() => {
                map.invalidateSize();
            }, 100);
            const t2 = setTimeout(() => {
                map.invalidateSize();
            }, 300);
            let ro = null;
            if (mapContainerRef.current) {
                ro = new ResizeObserver(() => {
                    map.invalidateSize();
                });
                ro.observe(mapContainerRef.current);
            }
            cleanupFn = () => {
                clearTimeout(t1);
                clearTimeout(t2);
                ro?.disconnect();
            };
        });
        let cleanupFn = null;
        return () => {
            isMounted = false;
            cleanupFn?.();
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);
    (0, ui.useEffect)(() => {
        if (markerRef.current && lat && lng) {
            markerRef.current.setLatLng([lat, lng]);
            if (mapInstanceRef.current) {
                mapInstanceRef.current.panTo([lat, lng]);
            }
        }
    }, [lat, lng]);
    return (h("div", { style: { marginTop: '4px' } },
        h("div", { ref: mapContainerRef, className: "w-full h-60 relative overflow-hidden z-0 [isolation:isolate] bg-[#eef2ec] border border-[var(--line)]", style: {
                width: '100%',
                height: '240px',
                position: 'relative',
                overflow: 'hidden',
                isolation: 'isolate',
                zIndex: 0,
                border: '1px solid var(--line)',
                background: '#eef2ec',
                borderRadius: '2px',
            } }),
        h("div", { style: {
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px',
                color: 'var(--muted)',
                marginTop: '6px',
            } },
            h("span", null, t('pinnedCoordinates', {
                coords: `${lat.toFixed(6)}° N, ${lng.toFixed(6)}° E`,
            })),
            h("span", null, t('dragHint')))));
}
});
