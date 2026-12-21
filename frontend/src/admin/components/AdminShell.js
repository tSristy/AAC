'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    Alert, Avatar, Badge, Box, CircularProgress, Divider, Drawer, GlobalStyles, IconButton, InputBase, ListItemIcon,
    Menu, MenuItem, Snackbar, Tooltip, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import { api } from '../api';
import { NAV, RESOURCES } from '../config';
import siteTheme from '@/theme/theme';

/* ── Admin design tokens (footer green + site theme) ── */
export const A = {
    sidebar: '#0E1A14',
    sidebarText: 'rgba(255,255,255,0.70)',
    sidebarMuted: 'rgba(255,255,255,0.40)',
    activeBg: 'rgba(255,255,255,0.09)',
    accent: '#66cc33',
    primary: '#187b3d',
    bg: '#ffffff',
    card: '#ffffff',
    border: '#e8ecea',
    text: '#17211c',
    muted: '#6b7671',
    radius: '16px',
};

export const cardSx = { bgcolor: A.card, border: `1px solid ${A.border}`, borderRadius: A.radius };

const SIDEBAR_W = 248;
const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

function SidebarContent({ pathname, unread, onNavigate, onLogout }) {
    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: A.sidebar, color: 'white' }}>
            <Box component={Link} href="/admin" onClick={onNavigate} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 3, height: 72, textDecoration: 'none', color: 'white', flexShrink: 0 }}>
                <Box component="img" src="/logo_white.png" alt="Great Wall" sx={{ height: 34, width: 'auto' }} />
            </Box>

            <Box component="nav" sx={{ flex: 1, overflowY: 'auto', px: 2, pb: 2, scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.25) transparent', '&::-webkit-scrollbar': { width: 6 }, '&::-webkit-scrollbar-track': { background: 'transparent' }, '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.25)', borderRadius: 3 }, '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(255,255,255,0.4)' } }}>
                {NAV.map((item) => {
                    if (item.section) {
                        return (
                            <Typography key={item.section} sx={{ px: 1.5, pt: 3, pb: 1, fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: A.sidebarMuted, fontWeight: 500 }}>
                                {item.section}
                            </Typography>
                        );
                    }
                    const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const Icon = item.icon;
                    const badge = item.badge === 'unread' && unread > 0 ? unread : null;
                    return (
                        <Box
                            key={item.href}
                            component={Link}
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={active ? 'page' : undefined}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                px: 1.5,
                                py: 1.1,
                                mb: 0.25,
                                borderRadius: '10px',
                                textDecoration: 'none',
                                color: active ? 'white' : A.sidebarText,
                                bgcolor: active ? A.activeBg : 'transparent',
                                fontWeight: active ? 500 : 400,
                                fontSize: '0.95rem',
                                transition: 'background-color .15s, color .15s',
                                '&:hover': { bgcolor: A.activeBg, color: 'white' },
                            }}
                        >
                            <Icon sx={{ fontSize: 20 }} />
                            <Box component="span" sx={{ flex: 1 }}>{item.label}</Box>
                            {badge !== null && (
                                <Box component="span" sx={{ fontSize: '0.72rem', fontWeight: 600, px: 0.9, py: 0.15, borderRadius: '6px', color: A.accent, bgcolor: 'rgba(102,204,51,0.14)', border: '1px solid rgba(102,204,51,0.35)' }}>
                                    {String(badge).padStart(2, '0')}
                                </Box>
                            )}
                        </Box>
                    );
                })}
            </Box>

            <Box sx={{ px: 2, pb: 3, pt: 1, flexShrink: 0 }}>
                <Box
                    component="button"
                    type="button"
                    onClick={onLogout}
                    sx={{ all: 'unset', boxSizing: 'border-box', width: '100%', display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1.1, borderRadius: '10px', color: A.sidebarText, cursor: 'pointer', fontSize: '0.95rem', '&:hover': { bgcolor: A.activeBg, color: 'white' }, '&:focus-visible': { outline: `2px solid ${A.accent}` } }}
                >
                    <LogoutIcon sx={{ fontSize: 20 }} /> Logout
                </Box>
            </Box>
        </Box>
    );
}

function TopSearch() {
    const pathname = usePathname();
    const params = useSearchParams();
    // Remount (and so reset the text) whenever the page or its search changes
    return <TopSearchBox key={`${pathname}?${params.get('q') || ''}`} pathname={pathname} params={params} />;
}

function TopSearchBox({ pathname, params }) {
    const router = useRouter();
    const section = pathname.split('/')[2];
    const searchable = RESOURCES[section] || section === 'messages';
    const [q, setQ] = useState(params.get('q') || '');

    const submit = (e) => {
        e.preventDefault();
        const target = searchable ? pathname : '/admin/messages';
        const next = new URLSearchParams(searchable ? params.toString() : '');
        if (q.trim()) next.set('q', q.trim());
        else next.delete('q');
        next.delete('page');
        router.push(`${target}${next.toString() ? `?${next}` : ''}`);
    };

    const placeholder = searchable ? `Search ${section === 'messages' ? 'messages' : RESOURCES[section].label.toLowerCase()}…` : 'Search messages…';
    return (
        <Box component="form" onSubmit={submit} role="search" sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#eef3f0', borderRadius: '10px', px: 1.5, height: 40, width: { xs: '100%', sm: 320 }, maxWidth: '100%' }}>
            <SearchIcon sx={{ color: A.muted, fontSize: 20 }} />
            <InputBase value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} inputProps={{ 'aria-label': placeholder }} sx={{ flex: 1, fontSize: '0.92rem' }} />
        </Box>
    );
}

export default function AdminShell({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [admin, setAdmin] = useState(null);
    const [checking, setChecking] = useState(true);
    const [unread, setUnread] = useState(0);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [menuEl, setMenuEl] = useState(null);
    const [toastState, setToastState] = useState(null);

    const toast = useCallback((message, severity = 'success') => setToastState({ message, severity, key: Date.now() }), []);

    const refreshUnread = useCallback(async () => {
        try {
            const res = await api.get('/api/admin/messages?isRead=false&pageSize=1');
            setUnread(res.total);
        } catch { /* ignore */ }
    }, []);

    // Sign-in check
    useEffect(() => {
        let alive = true;
        api.get('/api/auth/me')
            .then((res) => {
                if (!alive) return;
                setAdmin(res.admin);
                setChecking(false);
                refreshUnread();
            })
            .catch(() => alive && router.replace(`/login?next=${encodeURIComponent(pathname)}`));
        return () => { alive = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Any 401 later (session expired) → back to login
    useEffect(() => {
        const onUnauthorized = () => router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        window.addEventListener('aac-admin:unauthorized', onUnauthorized);
        return () => window.removeEventListener('aac-admin:unauthorized', onUnauthorized);
    }, [router]);

    // Refresh the unread badge every 2 minutes
    useEffect(() => {
        if (!admin) return undefined;
        const t = setInterval(refreshUnread, 120000);
        return () => clearInterval(t);
    }, [admin, refreshUnread]);

    const logout = async () => {
        try { await api.post('/api/auth/logout'); } catch { /* ignore */ }
        router.replace('/login');
    };

    const ctx = useMemo(() => ({ admin, setAdmin, unread, refreshUnread, toast }), [admin, unread, refreshUnread, toast]);

    if (checking) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: A.bg }}>
                <CircularProgress sx={{ color: A.primary }} />
            </Box>
        );
    }

    const initials = (admin?.name || admin?.username || 'A').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const sidebar = <SidebarContent pathname={pathname} unread={unread} onNavigate={() => setMobileOpen(false)} onLogout={logout} />;

    return (
        <AdminContext.Provider value={ctx}>
            {/* Admin only: use the site font everywhere, including drawers and menus */}
            <GlobalStyles styles={{ body: { fontFamily: siteTheme.typography.fontFamily, backgroundColor: A.bg } }} />
            <Box sx={{ minHeight: '100vh', bgcolor: A.bg, display: 'flex', color: A.text }}>
                {/* Sidebar: fixed on desktop, slide-in on mobile */}
                <Box component="aside" sx={{ width: SIDEBAR_W, flexShrink: 0, display: { xs: 'none', lg: 'block' } }}>
                    <Box sx={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: SIDEBAR_W }}>{sidebar}</Box>
                </Box>
                <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} sx={{ display: { lg: 'none' } }} slotProps={{ paper: { sx: { width: SIDEBAR_W, border: 0 } } }}>
                    {sidebar}
                </Drawer>

                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                    {/* Top bar */}
                    <Box
                        component="header"
                        sx={{ position: 'sticky', top: 0, zIndex: 10, bgcolor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${A.border}`, height: 72, display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, px: { xs: 1.5, sm: 3, md: 4 } }}
                    >
                        <IconButton onClick={() => setMobileOpen(true)} sx={{ display: { lg: 'none' } }} aria-label="Open menu">
                            <MenuIcon />
                        </IconButton>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <TopSearch />
                        </Box>
                        <Tooltip title="View website">
                            <IconButton component="a" href="/" target="_blank" rel="noopener noreferrer" sx={{ border: `1px solid ${A.border}`, display: { xs: 'none', sm: 'inline-flex' } }} aria-label="View website">
                                <PublicOutlinedIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={unread ? `${unread} new message${unread > 1 ? 's' : ''}` : 'Messages'}>
                            <IconButton component={Link} href="/admin/messages?isRead=false" sx={{ border: `1px solid ${A.border}` }} aria-label="Messages">
                                <Badge badgeContent={unread} color="success" max={99}>
                                    <NotificationsOutlinedIcon fontSize="small" />
                                </Badge>
                            </IconButton>
                        </Tooltip>
                        <IconButton onClick={(e) => setMenuEl(e.currentTarget)} aria-label="Account menu" sx={{ p: 0.5 }}>
                            <Avatar sx={{ width: 38, height: 38, bgcolor: A.primary, fontSize: '0.95rem' }}>{initials}</Avatar>
                        </IconButton>
                        <Menu anchorEl={menuEl} open={Boolean(menuEl)} onClose={() => setMenuEl(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
                            <Box sx={{ px: 2, py: 1 }}>
                                <Typography fontWeight={600}>{admin?.name || 'Administrator'}</Typography>
                                <Typography variant="body2" color="text.secondary">@{admin?.username}</Typography>
                            </Box>
                            <Divider />
                            <MenuItem component={Link} href="/admin/account" onClick={() => setMenuEl(null)}>
                                <ListItemIcon><ManageAccountsOutlinedIcon fontSize="small" /></ListItemIcon> Account & password
                            </MenuItem>
                            <MenuItem onClick={logout}>
                                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon> Logout
                            </MenuItem>
                        </Menu>
                    </Box>

                    <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1440, width: '100%', mx: 'auto' }}>
                        {children}
                    </Box>
                </Box>
            </Box>

            <Snackbar
                key={toastState?.key}
                open={Boolean(toastState)}
                autoHideDuration={toastState?.severity === 'error' ? 6000 : 3000}
                onClose={(_, reason) => reason !== 'clickaway' && setToastState(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                {toastState ? (
                    <Alert severity={toastState.severity} variant="filled" onClose={() => setToastState(null)} sx={{ minWidth: 280 }}>
                        {toastState.message}
                    </Alert>
                ) : <span />}
            </Snackbar>
        </AdminContext.Provider>
    );
}

export function PageHeader({ title, description, actions }) {
    return (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'flex-end' }, justifyContent: 'space-between', gap: 2, mb: 3 }}>
            <Box sx={{ minWidth: 0 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.45rem', md: '1.75rem' }, fontWeight: 600, color: A.text, lineHeight: 1.25 }}>{title}</Typography>
                {description && <Typography sx={{ color: A.muted, mt: 0.5, fontSize: '0.95rem' }}>{description}</Typography>}
            </Box>
            {actions && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', flexShrink: 0 }}>{actions}</Box>}
        </Box>
    );
}
