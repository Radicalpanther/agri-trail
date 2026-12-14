define('components/VerifiedBadge', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VerifiedBadge = VerifiedBadge;
const ui = require('ui');
const lucide_ui = require('icons');
const i18n = require('translations');
function VerifiedBadge({ size = 'sm', className, style }) {
    const t = (0, i18n.useTranslations)('farmDetail.trust');
    const [isOpen, setIsOpen] = (0, ui.useState)(false);
    (0, ui.useEffect)(() => {
        if (!isOpen)
            return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape')
                setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);
    return (h(Fragment, null,
        h("button", { type: "button", onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsOpen(true);
            }, className: className, title: t('badgeTitle'), "aria-haspopup": "dialog", "aria-expanded": isOpen, style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: size === 'md' ? '6px' : '4px',
                padding: size === 'md' ? '4px 10px' : '2px 7px',
                background: 'var(--mint)',
                border: '1px solid #c2d6be',
                borderRadius: '3px',
                color: 'var(--forest)',
                fontSize: size === 'md' ? '12px' : '10.5px',
                fontWeight: 700,
                letterSpacing: '-0.1px',
                lineHeight: 1.4,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                ...style,
            } },
            h(lucide_ui.Check, { size: size === 'md' ? 13 : 11, strokeWidth: 2.2, style: { color: 'var(--leaf)' } }),
            h("span", null, t('badge'))),
        isOpen && (h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "verified-dialog-title", onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsOpen(false);
            }, style: {
                position: 'fixed',
                inset: 0,
                background: 'rgba(23, 53, 43, 0.55)',
                backdropFilter: 'blur(2px)',
                zIndex: 9999,
                display: 'grid',
                placeItems: 'center',
                padding: '16px',
            } },
            h("div", { onClick: (e) => {
                    e.stopPropagation();
                }, style: {
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    maxWidth: '480px',
                    width: '100%',
                    padding: '24px 22px',
                    boxShadow: '0 16px 36px rgba(23, 53, 43, 0.22)',
                    position: 'relative',
                    textAlign: 'left',
                } },
                h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' } },
                    h("div", null,
                        h("p", { style: {
                                textTransform: 'uppercase',
                                letterSpacing: '1.2px',
                                fontSize: '10px',
                                fontWeight: 800,
                                color: 'var(--leaf)',
                                margin: '0 0 4px',
                            } }, t('modalKicker')),
                        h("h3", { id: "verified-dialog-title", style: {
                                fontSize: '20px',
                                letterSpacing: '-0.5px',
                                color: 'var(--ink)',
                                margin: 0,
                            } }, t('modalHeading'))),
                    h("button", { type: "button", onClick: () => setIsOpen(false), "aria-label": t('closeDialog'), style: {
                            color: 'var(--muted)',
                            padding: '4px',
                            display: 'grid',
                            placeItems: 'center',
                            borderRadius: '3px',
                        } },
                        h(lucide_ui.X, { size: 18, strokeWidth: 1.75 }))),
                h("p", { style: { fontSize: '13px', lineHeight: 1.6, color: '#53685d', margin: '0 0 16px' } }, t('modalIntro')),
                h("div", { style: { display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' } },
                    h("div", { style: { display: 'flex', gap: '10px', alignItems: 'flex-start' } },
                        h("div", { style: { color: 'var(--leaf)', marginTop: '2px' } },
                            h(lucide_ui.UserCheck, { size: 16, strokeWidth: 1.75 })),
                        h("div", { style: { fontSize: '12.5px', lineHeight: 1.5 } },
                            h("strong", { style: { color: 'var(--ink)', display: 'block' } }, t('hostIdentityTitle')),
                            h("span", { style: { color: 'var(--muted)' } }, t('hostIdentityDesc')))),
                    h("div", { style: { display: 'flex', gap: '10px', alignItems: 'flex-start' } },
                        h("div", { style: { color: 'var(--leaf)', marginTop: '2px' } },
                            h(lucide_ui.ClipboardCheck, { size: 16, strokeWidth: 1.75 })),
                        h("div", { style: { fontSize: '12.5px', lineHeight: 1.5 } },
                            h("strong", { style: { color: 'var(--ink)', display: 'block' } }, t('checklistTitle')),
                            h("span", { style: { color: 'var(--muted)' } }, t('checklistDesc')))),
                    h("div", { style: { display: 'flex', gap: '10px', alignItems: 'flex-start' } },
                        h("div", { style: { color: 'var(--leaf)', marginTop: '2px' } },
                            h(lucide_ui.PhoneCall, { size: 16, strokeWidth: 1.75 })),
                        h("div", { style: { fontSize: '12.5px', lineHeight: 1.5 } },
                            h("strong", { style: { color: 'var(--ink)', display: 'block' } }, t('contactTitle')),
                            h("span", { style: { color: 'var(--muted)' } }, t('contactDesc'))))),
                h("div", { style: {
                        background: 'var(--mint)',
                        border: '1px solid #c8dcc4',
                        padding: '12px 14px',
                        fontSize: '11.5px',
                        lineHeight: 1.55,
                        color: 'var(--forest)',
                        display: 'flex',
                        gap: '9px',
                        alignItems: 'flex-start',
                    } },
                    h(lucide_ui.ShieldAlert, { size: 16, strokeWidth: 1.75, style: { flexShrink: 0, marginTop: '2px', color: 'var(--leaf)' } }),
                    h("div", null,
                        h("strong", null, t('privacyNoteLabel')),
                        " ",
                        t('privacyNoteDesc'))),
                h("button", { type: "button", onClick: () => setIsOpen(false), className: "primary-btn", style: {
                        width: '100%',
                        marginTop: '16px',
                        padding: '10px 16px',
                        fontSize: '12px',
                    } }, t('understoodBtn')))))));
}
});
