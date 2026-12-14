define('components/AgriGuide', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trimIncompleteMarkdownLink = trimIncompleteMarkdownLink;
exports.AgriGuide = AgriGuide;
const ui = require('ui');
const link_1 = require('link');
const lucide_ui = require('icons');
const i18n = require('translations');
function trimIncompleteMarkdownLink(text, isStreaming) {
    if (!isStreaming || !text)
        return text;
    const unclosedUrl = text.match(/\[([^\]]+)\]\([^\)]*$/);
    if (unclosedUrl && unclosedUrl.index !== undefined) {
        return text.substring(0, unclosedUrl.index);
    }
    const labelOnly = text.match(/\[[^\]]+\]$/);
    if (labelOnly && labelOnly.index !== undefined) {
        return text.substring(0, labelOnly.index);
    }
    const unclosedBracket = text.match(/\[[^\]]*$/);
    if (unclosedBracket && unclosedBracket.index !== undefined) {
        return text.substring(0, unclosedBracket.index);
    }
    return text;
}
function renderInlineTokens(raw) {
    const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(raw)) !== null) {
        if (match.index > lastIndex) {
            parts.push(raw.substring(lastIndex, match.index));
        }
        const token = match[0];
        if (token.startsWith('**') && token.endsWith('**')) {
            const inner = token.substring(2, token.length - 2);
            parts.push(h("strong", { key: `bold-${match.index}`, style: { fontWeight: 700 } }, inner));
        }
        else if (token.startsWith('[')) {
            const linkMatch = token.match(/\[([^\]]+)\]\(([^)]+)\)/);
            if (linkMatch) {
                parts.push(h(link_1.default, { key: `link-${match.index}`, href: linkMatch[2], prefetch: false, className: "agriguide-link" }, linkMatch[1]));
            }
            else {
                parts.push(token);
            }
        }
        lastIndex = match.index + token.length;
    }
    if (lastIndex < raw.length) {
        parts.push(raw.substring(lastIndex));
    }
    return parts.length > 0 ? parts : raw;
}
function FormattedMessage({ text, isStreaming, }) {
    const visibleText = trimIncompleteMarkdownLink(text, Boolean(isStreaming));
    const lines = visibleText.split('\n');
    const elements = [];
    let currentList = [];
    const flushList = (key) => {
        if (currentList.length > 0) {
            elements.push(h("ul", { key: key, className: "agriguide-ul" }, currentList));
            currentList = [];
        }
    };
    lines.forEach((line, idx) => {
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ');
        if (isBullet) {
            const content = trimmed.substring(2);
            currentList.push(h("li", { key: `li-${idx}`, className: "agriguide-li" }, renderInlineTokens(content)));
        }
        else {
            flushList(`list-before-${idx}`);
            if (trimmed.length > 0) {
                elements.push(h("p", { key: `p-${idx}`, className: "agriguide-para" }, renderInlineTokens(line)));
            }
        }
    });
    flushList(`list-final`);
    return (h("div", { className: `agriguide-formatted-text ${isStreaming ? 'is-streaming' : ''}` }, elements.length > 0 ? elements : h("span", null, renderInlineTokens(visibleText))));
}
function FarmCard({ farm, viewLabel }) {
    const [imageLoaded, setImageLoaded] = (0, ui.useState)(false);
    const [imageError, setImageError] = (0, ui.useState)(false);
    const hasImage = Boolean(farm.imageUrl) && !imageError;
    return (h("div", { className: "agriguide-farm-card" },
        h("div", { className: "agriguide-farm-thumb-wrapper" },
            !imageLoaded && hasImage && (h("div", { className: "agriguide-farm-skeleton", "aria-hidden": "true" })),
            hasImage ? (h("img", { src: farm.imageUrl, alt: farm.name, className: `agriguide-farm-img ${imageLoaded ? 'loaded' : 'loading'}`, onLoad: () => setImageLoaded(true), onError: () => setImageError(true), loading: "lazy" })) : (h("div", { className: "agriguide-farm-placeholder", "aria-hidden": "true" },
                h(lucide_ui.Bot, { size: 18, style: { opacity: 0.35 } })))),
        h("div", { className: "agriguide-farm-info" },
            h("div", { className: "agriguide-farm-header" },
                h("span", { className: "agriguide-farm-name", title: farm.name }, farm.name),
                farm.rating > 0 && (h("span", { className: "agriguide-farm-rating" },
                    h(lucide_ui.Star, { size: 11, className: "star-icon", fill: "var(--gold)" }),
                    h("span", null, farm.rating.toFixed(1)),
                    farm.reviewCount > 0 && (h("span", { className: "review-count" },
                        "(",
                        farm.reviewCount,
                        ")"))))),
            h("p", { className: "agriguide-farm-location" },
                farm.place,
                farm.state ? `, ${farm.state}` : ''),
            h("div", { className: "agriguide-farm-footer" },
                h("span", { className: "agriguide-farm-price" },
                    "\u20B9",
                    farm.price.toLocaleString('en-IN'),
                    ' ',
                    h("span", { className: "per-guest" }, "/ guest")),
                h(link_1.default, { href: `/farms/${farm.slug}`, prefetch: false, className: "agriguide-farm-btn" }, viewLabel)))));
}
function CopyButton({ text, label, copiedLabel, }) {
    const [copied, setCopied] = (0, ui.useState)(false);
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
        catch {
        }
    };
    return (h("button", { type: "button", className: "agriguide-copy-btn", onClick: handleCopy, "aria-label": copied ? copiedLabel : label, title: copied ? copiedLabel : label },
        copied ? (h(lucide_ui.Check, { size: 12, className: "copied-icon" })) : (h(lucide_ui.Copy, { size: 12 })),
        h("span", { className: "copy-label" }, copied ? copiedLabel : '')));
}
const STORAGE_KEY = 'agriguide_chat_messages_v1';
const SCROLL_STORAGE_KEY = 'agriguide_chat_scroll_v1';
function AgriGuide() {
    const locale = (0, i18n.useLocale)();
    const t = (0, i18n.useTranslations)('agriGuide');
    const [isOpen, setIsOpen] = (0, ui.useState)(false);
    const [showNewChatConfirm, setShowNewChatConfirm] = (0, ui.useState)(false);
    const [input, setInput] = (0, ui.useState)('');
    const [isStreaming, setIsStreaming] = (0, ui.useState)(false);
    const [activeStatus, setActiveStatus] = (0, ui.useState)('');
    const [showScrollBottom, setShowScrollBottom] = (0, ui.useState)(false);
    const [completedAnnouncement, setCompletedAnnouncement] = (0, ui.useState)('');
    const [messages, setMessages] = (0, ui.useState)([
        {
            id: 'welcome',
            role: 'assistant',
            content: t('welcome'),
            status: 'complete',
            chips: [
                t('suggestedPrompts.prompt1'),
                t('suggestedPrompts.prompt2'),
                t('suggestedPrompts.prompt3'),
            ],
        },
    ]);
    const panelRef = (0, ui.useRef)(null);
    const launcherRef = (0, ui.useRef)(null);
    const messagesContainerRef = (0, ui.useRef)(null);
    const messagesEndRef = (0, ui.useRef)(null);
    const textareaRef = (0, ui.useRef)(null);
    const abortControllerRef = (0, ui.useRef)(null);
    const isNearBottomRef = (0, ui.useRef)(true);
    const previousActiveElement = (0, ui.useRef)(null);
    (0, ui.useEffect)(() => {
        try {
            const saved = sessionStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const sanitized = parsed.slice(-20).map((m) => ({
                        id: m.id || `msg-${Math.random().toString(36).substring(2, 9)}`,
                        role: m.role === 'assistant' ? 'assistant' : 'user',
                        content: String(m.content || ''),
                        chips: Array.isArray(m.chips) ? m.chips : undefined,
                        farms: Array.isArray(m.farms) ? m.farms : undefined,
                        status: m.status === 'error' ? 'error' : 'complete',
                        statusText: undefined,
                    }));
                    setMessages(sanitized);
                }
            }
        }
        catch (e) {
            console.warn('Failed to restore AgriGuide session messages', e);
        }
    }, []);
    (0, ui.useEffect)(() => {
        if (!isStreaming) {
            try {
                const toSave = messages.slice(-20).map((m) => ({
                    id: m.id,
                    role: m.role,
                    content: m.content,
                    chips: m.chips,
                    farms: m.farms,
                    status: m.status,
                }));
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
            }
            catch (e) {
                console.warn('Failed to save AgriGuide session messages', e);
            }
        }
    }, [messages, isStreaming]);
    (0, ui.useEffect)(() => {
        setMessages((prev) => {
            if (prev.length === 1 && prev[0].role === 'assistant') {
                return [
                    {
                        id: 'welcome',
                        role: 'assistant',
                        content: t('welcome'),
                        status: 'complete',
                        chips: [
                            t('suggestedPrompts.prompt1'),
                            t('suggestedPrompts.prompt2'),
                            t('suggestedPrompts.prompt3'),
                        ],
                    },
                ];
            }
            return prev;
        });
    }, [locale, t]);
    const handleScroll = (0, ui.useCallback)(() => {
        const el = messagesContainerRef.current;
        if (!el)
            return;
        const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        isNearBottomRef.current = distanceFromBottom < 80;
        setShowScrollBottom(distanceFromBottom > 140);
        try {
            sessionStorage.setItem(SCROLL_STORAGE_KEY, String(el.scrollTop));
        }
        catch { }
    }, []);
    const scrollToBottom = (0, ui.useCallback)(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
            isNearBottomRef.current = true;
            setShowScrollBottom(false);
        }
    }, []);
    const scrollToBottomIfNeeded = (0, ui.useCallback)(() => {
        if (isNearBottomRef.current && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, []);
    (0, ui.useEffect)(() => {
        scrollToBottomIfNeeded();
    }, [messages, activeStatus, scrollToBottomIfNeeded]);
    (0, ui.useEffect)(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const newHeight = Math.min(textareaRef.current.scrollHeight, 100);
            textareaRef.current.style.height = `${Math.max(38, newHeight)}px`;
        }
    }, [input]);
    (0, ui.useEffect)(() => {
        if (isOpen) {
            previousActiveElement.current = document.activeElement;
            setTimeout(() => {
                try {
                    const savedScroll = sessionStorage.getItem(SCROLL_STORAGE_KEY);
                    if (savedScroll && messagesContainerRef.current) {
                        messagesContainerRef.current.scrollTop = Number(savedScroll);
                    }
                    else {
                        scrollToBottomIfNeeded();
                    }
                }
                catch { }
                textareaRef.current?.focus();
            }, 100);
        }
        else {
            if (previousActiveElement.current) {
                previousActiveElement.current.focus();
            }
            else {
                launcherRef.current?.focus();
            }
            setShowNewChatConfirm(false);
        }
    }, [isOpen, scrollToBottomIfNeeded]);
    (0, ui.useEffect)(() => {
        const handleGlobalKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isOpen]);
    const handlePanelKeyDown = (e) => {
        if (e.key !== 'Tab')
            return;
        const panel = panelRef.current;
        if (!panel || window.innerWidth > 640)
            return;
        const focusableElements = panel.querySelectorAll('button:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]');
        if (focusableElements.length === 0)
            return;
        const firstEl = focusableElements[0];
        const lastEl = focusableElements[focusableElements.length - 1];
        if (e.shiftKey) {
            if (document.activeElement === firstEl) {
                e.preventDefault();
                lastEl.focus();
            }
        }
        else {
            if (document.activeElement === lastEl) {
                e.preventDefault();
                firstEl.focus();
            }
        }
    };
    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsStreaming(false);
        setActiveStatus('');
        setMessages((prev) => {
            const updated = [...prev];
            if (updated.length > 0 && updated[updated.length - 1].role === 'assistant') {
                updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    status: 'stopped',
                    statusText: undefined,
                };
            }
            return updated;
        });
    };
    const handleConfirmNewChat = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsStreaming(false);
        setActiveStatus('');
        setShowNewChatConfirm(false);
        setInput('');
        try {
            sessionStorage.removeItem(STORAGE_KEY);
            sessionStorage.removeItem(SCROLL_STORAGE_KEY);
        }
        catch { }
        setMessages([
            {
                id: 'welcome',
                role: 'assistant',
                content: t('welcome'),
                status: 'complete',
                chips: [
                    t('suggestedPrompts.prompt1'),
                    t('suggestedPrompts.prompt2'),
                    t('suggestedPrompts.prompt3'),
                ],
            },
        ]);
        setTimeout(() => textareaRef.current?.focus(), 80);
    };
    const handleSend = async (messageText) => {
        const textToSend = (messageText ?? input).trim();
        if (!textToSend || isStreaming)
            return;
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setMessages((prev) => [
                ...prev,
                { id: `user-${Date.now()}`, role: 'user', content: textToSend },
                {
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    content: t('offline'),
                    status: 'error',
                },
            ]);
            setInput('');
            return;
        }
        const controller = new AbortController();
        abortControllerRef.current = controller;
        const userMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: textToSend,
        };
        const updatedMessages = [...messages, userMessage];
        const initialStatus = t('searching') || 'Searching farms...';
        const assistantMessageId = `assistant-${Date.now()}`;
        const assistantPlaceholder = {
            id: assistantMessageId,
            role: 'assistant',
            content: '',
            status: 'streaming',
            statusText: initialStatus,
        };
        setMessages([...updatedMessages, assistantPlaceholder]);
        setInput('');
        setIsStreaming(true);
        setActiveStatus(initialStatus);
        isNearBottomRef.current = true;
        let accumulatedText = '';
        let finalChips = [];
        let finalFarms = [];
        const processEvent = (event) => {
            if (process.env.NODE_ENV === 'development') {
                console.debug('[AgriGuide SSE Event]:', event.type, event);
            }
            if (event.type === 'status') {
                const newStatus = (event.status || '').trim();
                if (newStatus) {
                    setActiveStatus(newStatus);
                    setMessages((prev) => {
                        const copy = [...prev];
                        if (copy.length > 0 && copy[copy.length - 1].role === 'assistant') {
                            copy[copy.length - 1] = {
                                ...copy[copy.length - 1],
                                statusText: newStatus,
                            };
                        }
                        return copy;
                    });
                }
            }
            else if (event.type === 'delta') {
                setActiveStatus('');
                accumulatedText += event.text || '';
                const currentText = accumulatedText;
                setMessages((prev) => {
                    const copy = [...prev];
                    if (copy.length > 0 && copy[copy.length - 1].role === 'assistant') {
                        copy[copy.length - 1] = {
                            ...copy[copy.length - 1],
                            content: currentText,
                            status: 'streaming',
                            statusText: undefined,
                        };
                    }
                    return copy;
                });
                scrollToBottomIfNeeded();
            }
            else if (event.type === 'done') {
                finalChips = Array.isArray(event.chips) ? event.chips : [];
                finalFarms = Array.isArray(event.farms) ? event.farms : [];
                setMessages((prev) => {
                    const copy = [...prev];
                    if (copy.length > 0 && copy[copy.length - 1].role === 'assistant') {
                        copy[copy.length - 1] = {
                            ...copy[copy.length - 1],
                            content: accumulatedText,
                            chips: finalChips,
                            farms: finalFarms,
                            status: 'complete',
                            statusText: undefined,
                        };
                    }
                    return copy;
                });
                setIsStreaming(false);
                setCompletedAnnouncement(accumulatedText);
                scrollToBottomIfNeeded();
            }
            else if (event.type === 'error') {
                accumulatedText = event.text || accumulatedText;
                setMessages((prev) => {
                    const copy = [...prev];
                    if (copy.length > 0 && copy[copy.length - 1].role === 'assistant') {
                        copy[copy.length - 1] = {
                            ...copy[copy.length - 1],
                            content: accumulatedText,
                            status: 'error',
                            statusText: undefined,
                        };
                    }
                    return copy;
                });
                setIsStreaming(false);
            }
        };
        try {
            const response = await previewRequest('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
                    locale,
                }),
                signal: controller.signal,
            });
            if (!response.ok) {
                if (response.status === 429) {
                    setMessages((prev) => {
                        const updated = [...prev];
                        if (updated.length > 0) {
                            updated[updated.length - 1] = {
                                ...updated[updated.length - 1],
                                content: t('rateLimited'),
                                status: 'error',
                                statusText: undefined,
                            };
                        }
                        return updated;
                    });
                    return;
                }
                const errJson = await response.json().catch(() => ({}));
                const errorMsg = errJson?.error || `Server error (${response.status})`;
                setMessages((prev) => {
                    const updated = [...prev];
                    if (updated.length > 0) {
                        updated[updated.length - 1] = {
                            ...updated[updated.length - 1],
                            content: errorMsg,
                            status: 'error',
                            statusText: undefined,
                        };
                    }
                    return updated;
                });
                return;
            }
            if (!response.body) {
                throw new Error('No streaming body received');
            }
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    buffer += decoder.decode();
                    break;
                }
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith('data:'))
                        continue;
                    const jsonStr = trimmed.substring(5).trim();
                    if (!jsonStr)
                        continue;
                    try {
                        const event = JSON.parse(jsonStr);
                        processEvent(event);
                    }
                    catch (parseErr) {
                        console.warn('[AgriGuide SSE parse error]:', parseErr);
                    }
                }
            }
            if (buffer.trim()) {
                const remainingLines = buffer.split('\n');
                for (const line of remainingLines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith('data:'))
                        continue;
                    const jsonStr = trimmed.substring(5).trim();
                    if (!jsonStr)
                        continue;
                    try {
                        const event = JSON.parse(jsonStr);
                        processEvent(event);
                    }
                    catch (parseErr) {
                        console.warn('[AgriGuide residual SSE parse error]:', parseErr);
                    }
                }
            }
        }
        catch (err) {
            if (err.name === 'AbortError') {
                return;
            }
            setMessages((prev) => {
                const copy = [...prev];
                if (copy.length > 0) {
                    copy[copy.length - 1] = {
                        ...copy[copy.length - 1],
                        content: t('connectionError'),
                        status: 'error',
                        statusText: undefined,
                    };
                }
                return copy;
            });
        }
        finally {
            setIsStreaming(false);
            setActiveStatus('');
            abortControllerRef.current = null;
            setMessages((prev) => {
                const copy = [...prev];
                if (copy.length > 0 && copy[copy.length - 1].role === 'assistant') {
                    const last = copy[copy.length - 1];
                    if (last.status === 'streaming') {
                        copy[copy.length - 1] = {
                            ...last,
                            content: accumulatedText || last.content,
                            chips: finalChips.length > 0 ? finalChips : last.chips,
                            farms: finalFarms.length > 0 ? finalFarms : last.farms,
                            status: 'complete',
                            statusText: undefined,
                        };
                    }
                }
                return copy;
            });
            scrollToBottomIfNeeded();
        }
    };
    const handleRetry = () => {
        const lastUser = [...messages].reverse().find((m) => m.role === 'user');
        if (!lastUser)
            return;
        setMessages((prev) => {
            const filtered = [...prev];
            if (filtered.length > 0 &&
                filtered[filtered.length - 1].role === 'assistant' &&
                filtered[filtered.length - 1].status === 'error') {
                filtered.pop();
            }
            return filtered;
        });
        handleSend(lastUser.content);
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    const isConversationEmpty = messages.length === 1 && messages[0].role === 'assistant';
    return (h(Fragment, null,
        h("div", { className: "sr-only", "aria-live": "polite", "aria-atomic": "true" }, completedAnnouncement),
        h("button", { ref: launcherRef, type: "button", className: `agriguide-launcher ${isOpen ? 'is-open' : ''}`, onClick: () => setIsOpen(!isOpen), "aria-label": isOpen
                ? t('closeAriaLabel')
                : 'Open AgriGuide chat, Ask the AgriBot!', "aria-expanded": isOpen, "aria-controls": "agriguide-chat-panel", title: "Ask the AgriBot!" }, isOpen ? (h(lucide_ui.X, { size: 20, strokeWidth: 2.2 })) : (h(Fragment, null,
            h(lucide_ui.Bot, { size: 18, strokeWidth: 2.2, className: "agriguide-launcher-icon" }),
            h("span", { className: "agriguide-launcher-label" }, "Ask the AgriBot!")))),
        isOpen && (h("div", { ref: panelRef, id: "agriguide-chat-panel", className: "agriguide-panel", role: "dialog", "aria-label": t('openAriaLabel'), "aria-modal": "true", onKeyDown: handlePanelKeyDown },
            h("div", { className: "agriguide-header" }, showNewChatConfirm ? (h("div", { className: "agriguide-confirm-bar" },
                h("span", { className: "agriguide-confirm-text" }, t('newChatConfirm')),
                h("div", { className: "agriguide-confirm-actions" },
                    h("button", { type: "button", className: "agriguide-confirm-btn confirm-clear", onClick: handleConfirmNewChat }, t('clearChat')),
                    h("button", { type: "button", className: "agriguide-confirm-btn confirm-cancel", onClick: () => setShowNewChatConfirm(false) }, t('cancel'))))) : (h(Fragment, null,
                h("div", { className: "agriguide-header-info" },
                    h("div", { className: "agriguide-title-row" },
                        h("span", { className: "agriguide-title" }, t('title'))),
                    h("p", { className: "agriguide-subtitle" }, t('subtitle'))),
                h("div", { className: "agriguide-header-actions" },
                    !isConversationEmpty && (h("button", { type: "button", className: "agriguide-header-btn", onClick: () => setShowNewChatConfirm(true), "aria-label": t('newChat'), title: t('newChat') },
                        h(lucide_ui.RotateCcw, { size: 15 }))),
                    h("button", { type: "button", className: "agriguide-header-btn", onClick: () => setIsOpen(false), "aria-label": t('closeAriaLabel'), title: t('closeAriaLabel') },
                        h(lucide_ui.X, { size: 17 })))))),
            h("div", { className: "agriguide-messages", ref: messagesContainerRef, onScroll: handleScroll },
                messages.map((m, idx) => {
                    const isLatestMessage = idx === messages.length - 1;
                    const showStarterChips = isConversationEmpty && idx === 0 && m.chips && m.chips.length > 0;
                    const showFollowUpChips = !isConversationEmpty &&
                        isLatestMessage &&
                        m.role === 'assistant' &&
                        m.status === 'complete' &&
                        !isStreaming &&
                        m.chips &&
                        m.chips.length > 0;
                    const isMessageStreaming = m.status === 'streaming';
                    return (h("div", { key: m.id || idx, className: `agriguide-bubble-row ${m.role === 'user' ? 'user' : 'assistant'}` },
                        m.role === 'assistant' && (h("div", { className: "agriguide-avatar", "aria-hidden": "true" },
                            h(lucide_ui.Bot, { size: 15 }))),
                        h("div", { className: "agriguide-bubble-container" },
                            h("div", { className: `agriguide-bubble ${m.role} ${m.status === 'error' ? 'error-bubble' : ''}` }, m.role === 'assistant' && m.content.length === 0 ? (h("div", { className: "agriguide-bubble-status" },
                                h("span", { className: "agriguide-thinking-dots" },
                                    h("span", { className: "dot" }),
                                    h("span", { className: "dot" }),
                                    h("span", { className: "dot" })),
                                h("span", { className: "status-label" }, m.statusText || activeStatus || t('searching')))) : (h(Fragment, null,
                                h(FormattedMessage, { text: m.content, isStreaming: isMessageStreaming }),
                                m.farms && m.farms.length > 0 && (h("div", { className: "agriguide-farm-cards-container" }, m.farms.map((farm, fIdx) => (h(FarmCard, { key: `${farm.slug}-${fIdx}`, farm: farm, viewLabel: t('viewStay') }))))),
                                m.status === 'error' && (h("div", { className: "agriguide-retry-row" },
                                    h("button", { type: "button", className: "agriguide-retry-btn", onClick: handleRetry },
                                        h(lucide_ui.RotateCcw, { size: 12 }),
                                        h("span", null, t('retry')))))))),
                            m.role === 'assistant' &&
                                m.status === 'complete' &&
                                m.content.length > 0 && (h(CopyButton, { text: m.content, label: t('copy'), copiedLabel: t('copied') })),
                            showStarterChips && m.chips && (h("div", { className: "agriguide-chips-row" }, m.chips.map((chip, cIdx) => (h("button", { key: cIdx, type: "button", className: "prompt-chip", onClick: () => handleSend(chip), disabled: isStreaming },
                                h("span", null, chip)))))),
                            showFollowUpChips && m.chips && (h("div", { className: "agriguide-chips-row" }, m.chips.map((chip, cIdx) => (h("button", { key: cIdx, type: "button", className: "prompt-chip", onClick: () => handleSend(chip), disabled: isStreaming },
                                h("span", null, chip)))))))));
                }),
                h("div", { ref: messagesEndRef }),
                showScrollBottom && (h("button", { type: "button", className: "agriguide-scroll-bottom-btn", onClick: scrollToBottom, "aria-label": t('scrollToBottom'), title: t('scrollToBottom') },
                    h(lucide_ui.ArrowDown, { size: 14 })))),
            h("form", { className: "agriguide-input-form", onSubmit: (e) => {
                    e.preventDefault();
                    handleSend();
                } },
                h("div", { className: "agriguide-input-row" },
                    h("textarea", { ref: textareaRef, rows: 1, value: input, maxLength: 500, onChange: (e) => setInput(e.target.value), onKeyDown: handleKeyDown, placeholder: t('inputPlaceholder'), disabled: isStreaming, className: "agriguide-textarea", "aria-label": t('inputPlaceholder') }),
                    isStreaming ? (h("button", { type: "button", onClick: handleStop, className: "agriguide-stop-btn", "aria-label": t('stopAriaLabel') || 'Stop generating response', title: t('stop') || 'Stop' },
                        h(lucide_ui.Square, { size: 14, fill: "#dc2626" }))) : (h("button", { type: "submit", disabled: !input.trim(), className: "agriguide-send-btn", "aria-label": t('sendAriaLabel'), title: "Send" },
                        h(lucide_ui.Send, { size: 15 })))),
                input.length >= 400 && (h("div", { className: "agriguide-char-counter" },
                    h("span", null,
                        input.length,
                        "/500"))))))));
}
});
