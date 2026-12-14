define('components/FarmImage', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FarmImage = FarmImage;
function resolveImageSrc(src) {
    if (typeof src !== 'string')
        return undefined;
    if (src.includes('ibb.co/R4TRDhPH')) {
        return 'https://i.ibb.co/CsKRHJv0/images.jpg';
    }
    return src;
}
function FarmImage({ src, alt = 'Farm stay', fallbackSrc = 'assets/placeholder.jpg', className, style, ...props }) {
    const resolvedSrc = resolveImageSrc(src) || fallbackSrc;
    return (h("img", { src: resolvedSrc, alt: alt, className: className, style: style, onError: (e) => {
            if (!e.currentTarget.src.endsWith(fallbackSrc)) {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallbackSrc;
            }
        }, ...props }));
}
});
