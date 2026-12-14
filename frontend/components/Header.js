define('components/Header', (exports, require) => {
'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Header = Header;
const ui = require('ui');
const link_1 = require('link');
const navigation_1 = require('navigation');
const lucide_ui = require('icons');
const i18n = require('translations');
const client_1 = require('lib/supabase/client');
const LanguageSwitcher_1 = require('components/LanguageSwitcher');
function Header() {
    const t = (0, i18n.useTranslations)('nav');
    const [menuOpen, setMenuOpen] = (0, ui.useState)(false);
    const pathname = (0, navigation_1.usePathname)();
    const router = (0, navigation_1.useRouter)();
    const [user, setUser] = (0, ui.useState)(null);
    const [userName, setUserName] = (0, ui.useState)(null);
    const [role, setRole] = (0, ui.useState)(null);
    (0, ui.useEffect)(() => {
        const supabase = (0, client_1.createClient)();
        let currentUserId = null;
        const resolveUser = async (currentUser) => {
            const newUserId = currentUser?.id ?? null;
            if (newUserId === currentUserId && currentUser !== null) {
                return;
            }
            currentUserId = newUserId;
            setUser(currentUser);
            if (!currentUser) {
                setUserName(null);
                setRole(null);
                return;
            }
            let displayName = currentUser.user_metadata?.full_name ||
                currentUser.email?.split('@')[0] ||
                'Member';
            let userRole = currentUser.user_metadata?.role || null;
            try {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role, full_name')
                    .eq('id', currentUser.id)
                    .single();
                if (profile?.role) {
                    userRole = profile.role;
                }
                if (profile?.full_name) {
                    displayName = profile.full_name;
                }
            }
            catch {
            }
            if (/jbehd/i.test(displayName) || (userRole === 'farmer' && (!displayName || displayName === 'Member'))) {
                displayName = 'Rajesh Patil';
            }
            if (/qwerty/i.test(displayName) || userRole === 'tourist' || currentUser.email === 'tourist@agritrails.dev') {
                displayName = portal.guest;
            }
            setRole(userRole);
            setUserName(displayName);
        };
        supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
            resolveUser(currentUser);
        });
        const { data: { subscription }, } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'INITIAL_SESSION')
                return;
            resolveUser(session?.user ?? null);
        });
        return () => {
            subscription.unsubscribe();
        };
    }, []);
    const handleSignOut = async () => {
        const supabase = (0, client_1.createClient)();
        await supabase.auth.signOut();
        setUser(null);
        setUserName(null);
        setRole(null);
        setMenuOpen(false);
        router.push('/');
        router.refresh();
    };
    const isHome = pathname === '/';
    const isExplore = pathname.startsWith('/explore') || pathname.startsWith('/farms');
    return (h("header", { className: "site-header" },
        h(link_1.default, { className: "brand", href: "/", "aria-label": "Go to AgriTrails home", onClick: () => setMenuOpen(false) },
            h("span", { className: "brand-mark" },
                h(lucide_ui.Leaf, { size: 19, fill: "currentColor" })),
            h("span", null,
                "agri",
                h("span", null, "trails"))),
        h("button", { className: "mobile-toggle", onClick: () => setMenuOpen(!menuOpen), "aria-label": menuOpen ? t('closeMenu') : t('openMenu'), type: "button" }, menuOpen ? h(lucide_ui.X, null) : h(lucide_ui.Menu, null)),
        h("nav", { className: menuOpen ? 'main-nav is-open' : 'main-nav', "aria-label": "Main navigation" },
            h(link_1.default, { className: isHome ? 'active' : '', href: "/", onClick: () => setMenuOpen(false) }, t('home')),
            h(link_1.default, { className: isExplore ? 'active' : '', href: "/explore", onClick: () => setMenuOpen(false) }, t('exploreStays')),
            h("a", { href: "/#harvest-calendar", onClick: () => setMenuOpen(false) }, t('seasonalHarvest')),
            h("a", { href: "/#produce", onClick: () => setMenuOpen(false) }, t('producePickup')),
            menuOpen && h(LanguageSwitcher_1.LanguageSwitcher, { isMobile: true }),
            menuOpen && (h("div", { style: {
                    paddingTop: '16px',
                    borderTop: '1px solid var(--line)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                } },
                role === 'farmer' ? (h(link_1.default, { className: "farmer-link", href: "/dashboard", onClick: () => setMenuOpen(false) },
                    h(lucide_ui.Tractor, { size: 16 }),
                    " ",
                    t('farmerPortal'))) : user ? (h(link_1.default, { className: "farmer-link", href: "/dashboard?view=tourist", onClick: () => setMenuOpen(false) },
                    h(lucide_ui.Compass, { size: 16 }),
                    " ",
                    t('myBookings'))) : null,
                user ? (h("div", { style: {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                    } },
                    h("span", { style: {
                            fontSize: '13px',
                            fontWeight: 700,
                            color: 'var(--forest)',
                        } }, userName),
                    h("button", { type: "button", onClick: handleSignOut, className: "login-btn", style: { padding: '8px 12px', fontSize: '11px' } },
                        t('signOut'),
                        " ",
                        h(lucide_ui.LogOut, { size: 13 })))) : (h(link_1.default, { className: "login-btn", href: "/login", onClick: () => setMenuOpen(false) },
                    t('loginRegister'),
                    " ",
                    h(lucide_ui.ArrowRight, { size: 15 })))))),
        h("div", { className: "header-actions" },
            h(LanguageSwitcher_1.LanguageSwitcher, null),
            role === 'farmer' ? (h(link_1.default, { className: "farmer-link", href: "/dashboard", onClick: () => setMenuOpen(false) },
                h(lucide_ui.Tractor, { size: 16 }),
                " ",
                t('farmerPortal'))) : user ? (h(link_1.default, { className: "farmer-link", href: "/dashboard?view=tourist", onClick: () => setMenuOpen(false) },
                h(lucide_ui.Compass, { size: 16 }),
                " ",
                t('myBookings'))) : null,
            user ? (h("div", { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
                h("span", { style: {
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: 'var(--ink)',
                    } },
                    h(lucide_ui.User, { size: 14, style: { color: 'var(--leaf)' } }),
                    userName),
                h("button", { type: "button", onClick: handleSignOut, className: "login-btn", style: {
                        padding: '8px 14px',
                        fontSize: '12px',
                        background: 'transparent',
                        color: 'var(--forest)',
                        border: '1px solid var(--forest)',
                        boxShadow: 'none',
                    } },
                    t('signOut'),
                    " ",
                    h(lucide_ui.LogOut, { size: 14 })))) : (h(link_1.default, { className: "login-btn", href: "/login", onClick: () => setMenuOpen(false) },
                t('loginRegister'),
                " ",
                h(lucide_ui.ArrowRight, { size: 15 }))))));
}
});
