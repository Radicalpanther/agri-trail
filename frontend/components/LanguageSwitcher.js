define('components/LanguageSwitcher', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LanguageSwitcher = LanguageSwitcher;
const ui = require('ui');
const navigation_1 = require('navigation');
const i18n = require('translations');
const lucide_ui = require('icons');
const config_1 = require('i18n/config');
const client_1 = require('lib/supabase/client');
function LanguageSwitcher({ className, isMobile = false, variant = 'dropdown', }) {
    const currentLocale = (0, i18n.useLocale)();
    const router = (0, navigation_1.useRouter)();
    const [isOpen, setIsOpen] = (0, ui.useState)(false);
    const [isPending, startTransition] = (0, ui.useTransition)();
    const dropdownRef = (0, ui.useRef)(null);
    (0, ui.useEffect)(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        }
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);
    const handleSelectLocale = (nextLocale) => {
        if (nextLocale === currentLocale) {
            setIsOpen(false);
            return;
        }
        localStorage.setItem('language', nextLocale);
        setIsOpen(false);
        try {
            const supabase = (0, client_1.createClient)();
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user) {
                    Promise.resolve(supabase
                        .from('profiles')
                        .update({ preferred_language: nextLocale })
                        .eq('id', user.id)).catch(() => { });
                }
            }).catch(() => { });
        }
        catch { }
        startTransition(() => {
            router.refresh();
        });
    };
    if (variant === 'pills') {
        return (h("div", { className: className, role: "group", "aria-label": "Select regional language", style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#f2f6f0',
                border: '1px solid var(--line)',
                borderRadius: '999px',
                padding: '3px',
            } },
            h(lucide_ui.Globe, { size: 14, style: { color: 'var(--forest)', marginLeft: '7px', marginRight: '2px', flexShrink: 0 } }),
            config_1.locales.map((loc) => {
                const isSelected = loc === currentLocale;
                return (h("button", { key: loc, type: "button", onClick: () => handleSelectLocale(loc), disabled: isPending, "aria-pressed": isSelected, style: {
                        padding: '5px 11px',
                        fontSize: '12px',
                        fontWeight: isSelected ? 700 : 500,
                        background: isSelected ? 'var(--forest)' : 'transparent',
                        color: isSelected ? '#ffffff' : 'var(--ink)',
                        border: 'none',
                        borderRadius: '999px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        whiteSpace: 'nowrap',
                    } }, config_1.localeLabels[loc]));
            })));
    }
    if (isMobile) {
        return (h("div", { className: className, style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                padding: '12px 0',
                borderTop: '1px solid var(--line)',
            } },
            h("span", { style: {
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: 'var(--muted)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                } },
                h(lucide_ui.Globe, { size: 14, style: { color: 'var(--forest)' } }),
                "Language"),
            h("div", { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, config_1.locales.map((loc) => {
                const isSelected = loc === currentLocale;
                return (h("button", { key: loc, type: "button", onClick: () => handleSelectLocale(loc), disabled: isPending, style: {
                        padding: '6px 12px',
                        fontSize: '13px',
                        fontWeight: isSelected ? 700 : 500,
                        background: isSelected ? 'var(--mint)' : '#f5f7f3',
                        color: isSelected ? 'var(--forest)' : 'var(--ink)',
                        border: isSelected ? '1px solid var(--forest)' : '1px solid var(--line)',
                        borderRadius: '999px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.15s ease',
                    } },
                    isSelected && h(lucide_ui.Check, { size: 13, style: { color: 'var(--forest)' } }),
                    config_1.localeLabels[loc]));
            }))));
    }
    return (h("div", { ref: dropdownRef, className: className, style: { position: 'relative', display: 'inline-block' } },
        h("button", { type: "button", onClick: () => setIsOpen((prev) => !prev), "aria-expanded": isOpen, "aria-haspopup": "listbox", "aria-label": "Select language", style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--forest)',
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: '10px',
                padding: '7px 12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
            } },
            h(lucide_ui.Globe, { size: 15, style: { color: 'var(--leaf)' } }),
            h("span", null, config_1.localeLabels[currentLocale] || 'English')),
        isOpen && (h("div", { role: "listbox", "aria-label": "Available languages", style: {
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: '12px',
                boxShadow: '0 10px 28px rgba(16, 54, 39, 0.12)',
                minWidth: '148px',
                zIndex: 100,
                padding: '5px',
            } }, config_1.locales.map((loc) => {
            const isSelected = loc === currentLocale;
            return (h("button", { key: loc, type: "button", role: "option", "aria-selected": isSelected, onClick: () => handleSelectLocale(loc), disabled: isPending, style: {
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 12px',
                    fontSize: '13px',
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? 'var(--forest)' : 'var(--ink)',
                    background: isSelected ? 'var(--mint)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    transition: 'background 0.15s ease',
                }, onMouseEnter: (e) => {
                    if (!isSelected) {
                        e.currentTarget.style.background = '#f4f7f2';
                    }
                }, onMouseLeave: (e) => {
                    if (!isSelected) {
                        e.currentTarget.style.background = 'transparent';
                    }
                } },
                h("span", null, config_1.localeLabels[loc]),
                isSelected && h(lucide_ui.Check, { size: 14, style: { color: 'var(--forest)' } })));
        })))));
}
});
