define('app/login/page', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = LoginPage;
const LoadingSkeleton_1 = require('components/LoadingSkeleton');
const ui = require('ui');
const link_1 = require('link');
const navigation_1 = require('navigation');
const lucide_ui = require('icons');
const client_1 = require('lib/supabase/client');
const i18n = require('translations');
function LoginForm() {
    const t = (0, i18n.useTranslations)('auth');
    const router = (0, navigation_1.useRouter)();
    const searchParams = (0, navigation_1.useSearchParams)();
    const redirectTarget = searchParams.get('redirect');
    const loginSchema = validation(false, t), registerSchema = validation(true, t);
    const [mode, setMode] = (0, ui.useState)('login');
    const [email, setEmail] = (0, ui.useState)('');
    const [password, setPassword] = (0, ui.useState)('');
    const [name, setName] = (0, ui.useState)('');
    const [phone, setPhone] = (0, ui.useState)('');
    const [role, setRole] = (0, ui.useState)('tourist');
    const [errorMsg, setErrorMsg] = (0, ui.useState)(null);
    const [infoMsg, setInfoMsg] = (0, ui.useState)(null);
    const [loading, setLoading] = (0, ui.useState)(false);
    const supabase = (0, client_1.createClient)();
    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        setInfoMsg(null);
        const parsed = loginSchema.safeParse({ email, password });
        if (!parsed.success) {
            setErrorMsg(parsed.error.issues[0]?.message || t('checkInputsError'));
            return;
        }
        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: parsed.data.email,
                password: parsed.data.password,
            });
            if (error) {
                setErrorMsg(error.message);
                return;
            }
            let role = data.user?.user_metadata?.role || null;
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', data.user.id)
                    .single();
                if (profile?.role) {
                    role = profile.role;
                }
            }
            catch {
            }
            const isSafeRedirect = typeof redirectTarget === 'string' &&
                redirectTarget.startsWith('/') &&
                !redirectTarget.startsWith('//') &&
                !redirectTarget.startsWith('/login');
            const destination = isSafeRedirect
                ? redirectTarget
                : role === 'farmer'
                    ? '/dashboard'
                    : '/';
            router.push(destination);
            router.refresh();
            if (typeof window !== 'undefined') {
                setTimeout(() => {
                    if (window.location.pathname === '/login') {
                        window.location.href = destination;
                    }
                }, 200);
            }
        }
        catch {
            setErrorMsg(t('unexpectedError'));
        }
        finally {
            setLoading(false);
        }
    };
    const handleRegister = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        setInfoMsg(null);
        const parsed = registerSchema.safeParse({
            name,
            email,
            password,
            phone,
            role,
        });
        if (!parsed.success) {
            setErrorMsg(parsed.error.issues[0]?.message || t('checkInputsError'));
            return;
        }
        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signUp({
                email: parsed.data.email,
                password: parsed.data.password,
                options: {
                    data: {
                        full_name: parsed.data.name,
                        phone: parsed.data.phone,
                        role: parsed.data.role,
                    },
                },
            });
            if (error) {
                setErrorMsg(error.message);
                return;
            }
            if (data.session) {
                const isSafeRedirect = typeof redirectTarget === 'string' &&
                    redirectTarget.startsWith('/') &&
                    !redirectTarget.startsWith('//') &&
                    !redirectTarget.startsWith('/login');
                const destination = isSafeRedirect
                    ? redirectTarget
                    : parsed.data.role === 'farmer'
                        ? '/dashboard'
                        : '/';
                router.push(destination);
                router.refresh();
            }
            else {
                setInfoMsg(t('registrationEmailNote'));
            }
        }
        catch {
            setErrorMsg(t('unexpectedError'));
        }
        finally {
            setLoading(false);
        }
    };
    return (h("section", { className: "booking-page", style: { maxWidth: '520px', margin: '40px auto 100px' } },
        h(link_1.default, { className: "back-link", href: "/" },
            "\u2190 ",
            t('backToHome')),
        h("div", { className: "booking-form" },
            h("div", { className: "form-header" },
                h("div", null,
                    h("p", { className: "section-kicker" }, t('memberAccess')),
                    h("h2", null, mode === 'login' ? t('loginTitle') : t('registerTitle')))),
            h("div", { style: {
                    display: 'flex',
                    gap: '8px',
                    marginBottom: '20px',
                    borderBottom: '1px solid var(--line)',
                    paddingBottom: '12px',
                } },
                h("button", { type: "button", onClick: () => {
                        setMode('login');
                        setErrorMsg(null);
                        setInfoMsg(null);
                    }, style: {
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: mode === 'login' ? 700 : 500,
                        color: mode === 'login' ? '#ffffff' : 'var(--muted)',
                        backgroundColor: mode === 'login' ? 'var(--forest)' : 'transparent',
                        border: '1px solid var(--line)',
                        cursor: 'pointer',
                    } }, t('signInTab')),
                h("button", { type: "button", onClick: () => {
                        setMode('register');
                        setErrorMsg(null);
                        setInfoMsg(null);
                    }, style: {
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: mode === 'register' ? 700 : 500,
                        color: mode === 'register' ? '#ffffff' : 'var(--muted)',
                        backgroundColor: mode === 'register' ? 'var(--forest)' : 'transparent',
                        border: '1px solid var(--line)',
                        cursor: 'pointer',
                    } }, t('registerTab'))),
            errorMsg && (h("div", { style: {
                    color: 'var(--ink)',
                    background: '#faeae8',
                    padding: '10px 14px',
                    fontSize: '12px',
                    marginBottom: '16px',
                    border: '1px solid #e8bcba',
                } }, errorMsg)),
            infoMsg && (h("div", { style: {
                    color: 'var(--forest)',
                    background: 'var(--mint)',
                    padding: '12px 14px',
                    fontSize: '12px',
                    marginBottom: '16px',
                    border: '1px solid var(--line)',
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'start',
                } },
                h(lucide_ui.CheckCircle2, { size: 16, style: { marginTop: '2px', flexShrink: 0 } }),
                h("span", null, infoMsg))),
            mode === 'login' ? (h("form", { onSubmit: handleLogin },
                h("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('emailLabel'),
                        h("input", { required: true, type: "email", placeholder: t('emailPlaceholder'), value: email, onChange: (e) => setEmail(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } })),
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('passwordLabel'),
                        h("input", { required: true, type: "password", placeholder: t('passwordPlaceholder'), value: password, onChange: (e) => setPassword(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } }))),
                h("button", { className: "primary-btn submit-btn", type: "submit", disabled: loading, style: { width: '100%', marginTop: '22px' } },
                    loading ? t('signingIn') : t('signInButton'),
                    " ",
                    h(lucide_ui.ArrowRight, { size: 17 })),
                h("div", { style: {
                        marginTop: '16px',
                        padding: '12px',
                        background: '#f8faf6',
                        border: '1px solid var(--line)',
                        textAlign: 'center',
                    } },
                    h("span", { style: {
                            display: 'block',
                            fontSize: '11px',
                            color: 'var(--muted)',
                            marginBottom: '8px',
                            fontWeight: 600,
                        } }, t('quickDemoTitle')),
                    h("div", { style: { display: 'flex', gap: '8px', justifyContent: 'center' } },
                        h("button", { type: "button", onClick: () => {
                                setEmail('farmer@agritrails.dev');
                                setPassword('123456');
                                setErrorMsg(null);
                            }, style: {
                                background: '#ffffff',
                                border: '1px solid var(--forest)',
                                color: 'var(--forest)',
                                padding: '6px 12px',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                borderRadius: '2px',
                            } }, t('demoFarmer')),
                        h("button", { type: "button", onClick: () => {
                                setEmail('tourist@agritrails.dev');
                                setPassword('123456');
                                setErrorMsg(null);
                            }, style: {
                                background: '#ffffff',
                                border: '1px solid var(--forest)',
                                color: 'var(--forest)',
                                padding: '6px 12px',
                                fontSize: '11px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                borderRadius: '2px',
                            } }, t('demoTourist')))))) : (h("form", { onSubmit: handleRegister },
                h("div", { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('fullNameLabel'),
                        h("input", { required: true, type: "text", placeholder: t('fullNamePlaceholder'), value: name, onChange: (e) => setName(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } })),
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('emailLabel'),
                        h("input", { required: true, type: "email", placeholder: t('emailPlaceholder'), value: email, onChange: (e) => setEmail(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } })),
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('phoneLabel'),
                        h("input", { required: true, type: "tel", placeholder: t('phonePlaceholder'), value: phone, onChange: (e) => setPhone(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } })),
                    h("label", { style: {
                            fontSize: '11px',
                            color: 'var(--muted)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '7px',
                        } },
                        t('passwordLabel'),
                        h("input", { required: true, type: "password", placeholder: t('passwordPlaceholderRegister'), value: password, onChange: (e) => setPassword(e.target.value), style: {
                                border: '1px solid var(--line)',
                                padding: '11px',
                                fontSize: '12px',
                            } })),
                    h("div", { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                        h("span", { style: { fontSize: '11px', color: 'var(--muted)' } }, t('roleQuestion')),
                        h("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' } },
                            h("label", { style: {
                                    border: '1px solid',
                                    borderColor: role === 'tourist' ? 'var(--forest)' : 'var(--line)',
                                    background: role === 'tourist' ? 'var(--mint)' : '#ffffff',
                                    padding: '10px 12px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '12px',
                                    color: 'var(--ink)',
                                    fontWeight: role === 'tourist' ? 700 : 500,
                                } },
                                h("input", { type: "radio", name: "role", value: "tourist", checked: role === 'tourist', onChange: () => setRole('tourist'), style: { accentColor: 'var(--forest)' } }),
                                t('roleTourist')),
                            h("label", { style: {
                                    border: '1px solid',
                                    borderColor: role === 'farmer' ? 'var(--forest)' : 'var(--line)',
                                    background: role === 'farmer' ? 'var(--mint)' : '#ffffff',
                                    padding: '10px 12px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '12px',
                                    color: 'var(--ink)',
                                    fontWeight: role === 'farmer' ? 700 : 500,
                                } },
                                h("input", { type: "radio", name: "role", value: "farmer", checked: role === 'farmer', onChange: () => setRole('farmer'), style: { accentColor: 'var(--forest)' } }),
                                t('roleFarmer'))))),
                h("button", { className: "primary-btn submit-btn", type: "submit", disabled: loading, style: { width: '100%', marginTop: '22px' } },
                    loading ? t('creatingAccount') : t('createAccountButton'),
                    ' ',
                    h(lucide_ui.ArrowRight, { size: 17 })),
                h("p", { className: "form-note" }, t('communityNote')))))));
}
function LoginFallback() {
    const t = (0, i18n.useTranslations)('auth');
    return (h("section", { className: "booking-page", style: { maxWidth: '520px', margin: '40px auto 100px', textAlign: 'center' } },
        h("div", { className: "booking-form" },
            h("div", { role: "status", "aria-label": t('loadingMemberAccess'), className: "space-y-5" },
                h(LoadingSkeleton_1.Skeleton, { className: "mx-auto h-8 w-2/3" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-10 w-full" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-10 w-full" }),
                h(LoadingSkeleton_1.Skeleton, { className: "h-11 w-full" })))));
}
function LoginPage() {
    return (h(ui.Suspense, { fallback: h(LoginFallback, null) },
        h(LoginForm, null)));
}
});
