define('components/TelegramConnect', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramConnect = TelegramConnect;
const ui = require('ui');
const react_dom_1 = require('react-dom');
const lucide_ui = require('icons');
const i18n = require('translations');
const pillClass = 'box-border inline-flex h-11 w-52 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--mint)] px-3.5 py-2.5 text-xs font-bold whitespace-nowrap';
function TelegramConnect({ compact = false, role = 'farmer', onStatusChange, }) {
    if (role === 'tourist') {
        return null;
    }
    const t = (0, i18n.useTranslations)('telegram');
    const [mounted, setMounted] = (0, ui.useState)(false);
    const [isLinked, setIsLinked] = (0, ui.useState)(false);
    const [loading, setLoading] = (0, ui.useState)(true);
    const [isConnecting, setIsConnecting] = (0, ui.useState)(false);
    const [connectError, setConnectError] = (0, ui.useState)(null);
    const [showConfirm, setShowConfirm] = (0, ui.useState)(false);
    const [isDisconnecting, setIsDisconnecting] = (0, ui.useState)(false);
    const [disconnectError, setDisconnectError] = (0, ui.useState)(null);
    const [toast, setToast] = (0, ui.useState)(null);
    (0, ui.useEffect)(() => {
        setMounted(true);
    }, []);
    (0, ui.useEffect)(() => {
        if (!toast)
            return;
        const timer = setTimeout(() => {
            setToast(null);
        }, 4000);
        return () => clearTimeout(timer);
    }, [toast]);
    const checkStatus = async () => {
        try {
            const res = await previewRequest('/api/telegram/status?role=farmer', { cache: 'no-store' });
            if (!res.ok)
                return false;
            const data = await res.json();
            const linked = Boolean(data.linked);
            setIsLinked(linked);
            if (onStatusChange)
                onStatusChange(linked);
            return linked;
        }
        catch {
            return false;
        }
        finally {
            setLoading(false);
        }
    };
    (0, ui.useEffect)(() => {
        checkStatus();
    }, []);
    (0, ui.useEffect)(() => {
        const handleFocus = () => {
            checkStatus();
        };
        const handleVisibility = () => {
            if (!document.hidden) {
                checkStatus();
            }
        };
        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, []);
    (0, ui.useEffect)(() => {
        if (!isConnecting || isLinked)
            return;
        let attempts = 0;
        const maxAttempts = 200;
        const interval = setInterval(async () => {
            attempts++;
            if (attempts >= maxAttempts) {
                clearInterval(interval);
                setIsConnecting(false);
                return;
            }
            if (document.hidden)
                return;
            const linked = await checkStatus();
            if (linked) {
                clearInterval(interval);
                setIsConnecting(false);
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [isConnecting, isLinked]);
    const handleConnect = async () => {
        setConnectError(null);
        setIsConnecting(true);
        let newTab = null;
        try {
            newTab = window.open('about:blank', '_blank');
        }
        catch {
            newTab = null;
        }
        try {
            const res = await previewRequest('/api/telegram/link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'farmer' }),
            });
            const data = await res.json();
            if (!res.ok || !data.linkUrl) {
                if (newTab && !newTab.closed)
                    newTab.close();
                setConnectError(data.error || 'Failed to create link');
                setIsConnecting(false);
                return;
            }
            if (newTab && !newTab.closed) {
                newTab.location.href = data.linkUrl;
            }
            else {
                window.location.href = data.linkUrl;
            }
        }
        catch {
            if (newTab && !newTab.closed)
                newTab.close();
            setConnectError('Network error connecting to Telegram');
            setIsConnecting(false);
        }
    };
    const handleDisconnect = async () => {
        setDisconnectError(null);
        setIsDisconnecting(true);
        try {
            const res = await previewRequest('/api/telegram/unlink', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: 'farmer' }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.error) {
                const errorMsg = data.error || 'Could not disconnect. Please try again.';
                setDisconnectError(errorMsg);
                setIsDisconnecting(false);
                setShowConfirm(false);
                setToast({ message: errorMsg, type: 'error' });
                return;
            }
            setIsLinked(false);
            setShowConfirm(false);
            setIsDisconnecting(false);
            if (onStatusChange)
                onStatusChange(false);
            setToast({ message: 'Telegram disconnected.', type: 'success' });
        }
        catch {
            const errorMsg = 'Could not disconnect. Please try again.';
            setDisconnectError(errorMsg);
            setIsDisconnecting(false);
            setShowConfirm(false);
            setToast({ message: errorMsg, type: 'error' });
        }
    };
    if (loading) {
        return (h("div", { role: "status", className: `${pillClass} text-[var(--muted)]` },
            h(lucide_ui.RefreshCw, { size: 12, className: "spin" }),
            h("span", { "aria-hidden": "true" }, "Telegram\u2026"),
            h("span", { className: "sr-only" }, t('checking'))));
    }
    const confirmationModal = showConfirm && (h("div", { role: "dialog", "aria-modal": "true", "aria-labelledby": "disconnect-dialog-title", style: {
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
        }, onClick: (e) => {
            if (e.target === e.currentTarget && !isDisconnecting) {
                setShowConfirm(false);
                setDisconnectError(null);
            }
        } },
        h("div", { style: {
                background: '#ffffff',
                border: '1px solid var(--line)',
                maxWidth: '380px',
                width: '100%',
                padding: '22px 24px',
                boxShadow: '0 12px 36px rgba(0, 0, 0, 0.18)',
                borderRadius: '4px',
            } },
            h("p", { id: "disconnect-dialog-title", style: {
                    margin: '0 0 16px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--ink)',
                    lineHeight: 1.5,
                } }, "Disconnect Telegram? You will stop receiving booking alerts."),
            disconnectError && (h("p", { style: {
                    margin: '0 0 12px',
                    fontSize: '11.5px',
                    color: '#dc2626',
                    fontWeight: 600,
                } }, disconnectError)),
            h("div", { style: {
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px',
                } },
                h("button", { type: "button", onClick: () => {
                        setShowConfirm(false);
                        setDisconnectError(null);
                    }, disabled: isDisconnecting, style: {
                        padding: '7px 14px',
                        fontSize: '12px',
                        fontWeight: 600,
                        background: '#ffffff',
                        border: '1px solid var(--line)',
                        color: 'var(--ink)',
                        cursor: isDisconnecting ? 'not-allowed' : 'pointer',
                        borderRadius: '2px',
                        minHeight: '32px',
                        whiteSpace: 'nowrap',
                    } }, "Cancel"),
                h("button", { type: "button", onClick: handleDisconnect, disabled: isDisconnecting, style: {
                        padding: '7px 14px',
                        fontSize: '12px',
                        fontWeight: 700,
                        background: '#dc2626',
                        border: 'none',
                        color: '#ffffff',
                        cursor: isDisconnecting ? 'wait' : 'pointer',
                        borderRadius: '2px',
                        minHeight: '32px',
                        whiteSpace: 'nowrap',
                    } }, isDisconnecting ? 'Disconnecting...' : 'Disconnect')))));
    const toastElement = toast && (h("div", { role: "status", "aria-live": "polite", className: "telegram-disconnect-toast", style: {
            position: 'fixed',
            bottom: 'calc(84px + env(safe-area-inset-bottom, 0px))',
            right: 'calc(24px + env(safe-area-inset-right, 0px))',
            zIndex: 9999,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            fontSize: '12.5px',
            fontWeight: 600,
            borderRadius: '4px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
            backgroundColor: toast.type === 'success' ? '#f4f8f3' : '#fef2f2',
            color: toast.type === 'success' ? 'var(--forest)' : '#991b1b',
            border: toast.type === 'success' ? '1px solid #86efac' : '1px solid #fecaca',
            lineHeight: 1.3,
            maxWidth: 'calc(100vw - 32px)',
            pointerEvents: 'auto',
        } },
        toast.type === 'success' ? (h(lucide_ui.Check, { size: 15, style: { color: 'var(--forest)', flexShrink: 0 } })) : (h(lucide_ui.X, { size: 15, style: { color: '#dc2626', flexShrink: 0 } })),
        h("span", { style: { whiteSpace: 'nowrap' } }, toast.message),
        h("button", { type: "button", onClick: () => setToast(null), "aria-label": "Close notification", style: {
                background: 'transparent',
                border: 'none',
                padding: '2px',
                marginLeft: '4px',
                cursor: 'pointer',
                color: toast.type === 'success' ? 'var(--forest)' : '#991b1b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '2px',
                minWidth: '24px',
                minHeight: '24px',
            } },
            h(lucide_ui.X, { size: 13 }))));
    return (h(Fragment, null,
        h("div", { style: {
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0,
            } }, isLinked ? (h("div", { className: `${pillClass} text-[var(--forest)]` },
            h(lucide_ui.Check, { size: 14, style: { color: 'var(--forest)', flexShrink: 0 } }),
            h("span", { style: { whiteSpace: 'nowrap' } }, t('connected')),
            h("button", { type: "button", onClick: () => setShowConfirm(true), "aria-label": t('disconnect'), title: t('disconnect'), className: "ml-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded p-0.5 text-red-600 hover:bg-black/5" },
                h(lucide_ui.X, { size: 14 })))) : (h("div", { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', flexShrink: 0 } },
            h("button", { type: "button", onClick: handleConnect, className: `${pillClass} cursor-pointer text-[var(--forest)] disabled:cursor-wait`, disabled: isConnecting }, isConnecting ? (h(Fragment, null,
                h(lucide_ui.RefreshCw, { size: 13, className: "spin" }),
                h("span", null, t('waiting')))) : (h(Fragment, null,
                h(lucide_ui.Send, { size: 13 }),
                h("span", null, t('connect'))))),
            connectError && (h("span", { style: { fontSize: '11px', color: '#dc2626', fontWeight: 600, whiteSpace: 'nowrap' } }, connectError))))),
        confirmationModal,
        mounted && toastElement ? (0, react_dom_1.createPortal)(toastElement, document.body) : null));
}
});
