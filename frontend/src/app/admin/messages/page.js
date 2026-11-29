'use client';
import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    Box, Button, CircularProgress, Drawer, IconButton, Pagination, Skeleton, Stack, Tab, Tabs, Tooltip, Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ReplyIcon from '@mui/icons-material/Reply';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { api } from '@/admin/api';
import { A, cardSx, PageHeader, useAdmin } from '@/admin/components/AdminShell';
import ConfirmDialog from '@/admin/components/ConfirmDialog';

const PAGE_SIZE = 25;
const fmt = (v) => new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function MessagesPage() {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const { toast, refreshUnread } = useAdmin();

    const q = params.get('q') || '';
    const status = params.get('isRead') || '';
    const page = Number(params.get('page')) || 1;
    const openId = params.get('open');

    const [data, setData] = useState({ items: [], total: 0 });
    const [reloadToken, setReloadToken] = useState(0);
    const requestKey = JSON.stringify([page, q, status, reloadToken]);
    const [loadedKey, setLoadedKey] = useState(null);
    const loading = loadedKey !== requestKey;
    const [selected, setSelected] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [busy, setBusy] = useState(false);
    const [exporting, setExporting] = useState(false);

    const setParam = (key, value) => {
        const next = new URLSearchParams(params.toString());
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page' && key !== 'open') next.delete('page');
        router.push(`${pathname}${next.toString() ? `?${next}` : ''}`);
    };

    const load = useCallback(() => setReloadToken((t) => t + 1), [setReloadToken]);

    useEffect(() => {
        let alive = true;
        const [pg, search, st] = JSON.parse(requestKey);
        const qs = new URLSearchParams({ page: String(pg), pageSize: String(PAGE_SIZE) });
        if (search) qs.set('q', search);
        if (st) qs.set('isRead', st);
        api.get(`/api/admin/messages?${qs}`)
            .then((res) => alive && setData(res))
            .catch((e) => alive && toast(e.message, 'error'))
            .finally(() => alive && setLoadedKey(requestKey));
        return () => { alive = false; };
    }, [requestKey, toast]);

    const open = useCallback(async (msg) => {
        setSelected(msg);
        if (!msg.isRead) {
            try {
                await api.put(`/api/admin/messages/${msg.id}`, { isRead: true });
                setData((d) => ({ ...d, items: d.items.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m)) }));
                refreshUnread();
            } catch { /* ignore */ }
        }
    }, [refreshUnread, setData, setSelected]);

    // Open a message linked from the dashboard (?open=ID)
    useEffect(() => {
        if (!openId) return;
        api.get(`/api/admin/messages/${openId}`).then(open).catch(() => {});
    }, [openId, open]);

    const markUnread = async (msg) => {
        await api.put(`/api/admin/messages/${msg.id}`, { isRead: false });
        setSelected(null);
        load();
        refreshUnread();
    };

    const markAllRead = async () => {
        setBusy(true);
        try {
            const r = await api.post('/api/admin/messages/mark-read', { all: true });
            toast(`${r.updated} message${r.updated === 1 ? '' : 's'} marked as read.`);
            load();
            refreshUnread();
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const exportExcel = async () => {
        setExporting(true);
        try {
            await api.download(`/api/admin/messages/export${status ? `?isRead=${status}` : ''}`, 'contact-messages.xlsx');
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setExporting(false);
        }
    };

    const confirmDelete = async () => {
        setBusy(true);
        try {
            await api.del(`/api/admin/messages/${toDelete.id}`);
            toast('Message deleted.');
            setToDelete(null);
            setSelected(null);
            load();
            refreshUnread();
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    const closeDrawer = () => {
        setSelected(null);
        if (openId) setParam('open', '');
    };

    const pages = Math.ceil(data.total / PAGE_SIZE);

    return (
        <Box>
            <PageHeader
                title="Contact Messages"
                description="Messages sent from the website's Contact page. They are stored in the database."
                actions={
                    <>
                        <Button onClick={markAllRead} disabled={busy} startIcon={<DoneAllIcon />} variant="outlined" sx={{ textTransform: 'none', borderRadius: '10px', borderColor: A.border, color: A.text, bgcolor: 'white', height: 42 }}>
                            Mark all read
                        </Button>
                        <Button onClick={exportExcel} disabled={exporting} startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />} variant="contained" disableElevation sx={{ textTransform: 'none', borderRadius: '10px', bgcolor: A.primary, height: 42, '&:hover': { bgcolor: '#12632f' } }}>
                            Download Excel
                        </Button>
                    </>
                }
            />

            <Box sx={{ ...cardSx, overflow: 'hidden' }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ px: 2, borderBottom: `1px solid ${A.border}`, alignItems: { sm: 'center' } }}>
                    <Tabs value={status} onChange={(_, v) => setParam('isRead', v)} sx={{ flex: 1, '& .MuiTab-root': { textTransform: 'none', minWidth: 0, px: 2 }, '& .Mui-selected': { color: `${A.primary} !important` }, '& .MuiTabs-indicator': { bgcolor: A.primary } }}>
                        <Tab value="" label="All" />
                        <Tab value="false" label="New" />
                        <Tab value="true" label="Read" />
                    </Tabs>
                    <Typography sx={{ fontSize: '0.85rem', color: A.muted, py: { xs: 1, sm: 0 } }}>
                        {loading ? 'Loading…' : `${data.total} message${data.total === 1 ? '' : 's'}`}{q && ` matching “${q}”`}
                    </Typography>
                </Stack>

                {loading && data.items.length === 0 ? (
                    [0, 1, 2, 3].map((i) => <Box key={i} sx={{ p: 2, borderBottom: `1px solid ${A.border}` }}><Skeleton width="30%" /><Skeleton width="70%" /></Box>)
                ) : data.items.length === 0 ? (
                    <Stack sx={{ py: 8, alignItems: 'center' }} spacing={1}>
                        <InboxOutlinedIcon sx={{ fontSize: 44, color: '#c3ccc7' }} />
                        <Typography fontWeight={500}>{q || status ? 'No messages match.' : 'No messages yet.'}</Typography>
                    </Stack>
                ) : (
                    data.items.map((m) => (
                        <Box
                            key={m.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => open(m)}
                            onKeyDown={(e) => e.key === 'Enter' && open(m)}
                            sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', px: 2, py: 1.75, borderBottom: `1px solid ${A.border}`, cursor: 'pointer', bgcolor: m.isRead ? 'white' : '#fbfdf9', '&:hover': { bgcolor: '#f6f9f7' }, '&:last-of-type': { borderBottom: 0 } }}
                        >
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: m.isRead ? 'transparent' : A.accent, mt: 1, flexShrink: 0 }} />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
                                    <Typography noWrap sx={{ fontWeight: m.isRead ? 500 : 700 }}>{m.name}</Typography>
                                    <Typography noWrap sx={{ fontSize: '0.85rem', color: A.muted, display: { xs: 'none', sm: 'block' } }}>{m.email}</Typography>
                                </Stack>
                                <Typography noWrap sx={{ fontSize: '0.9rem', color: m.isRead ? A.muted : A.text }}>
                                    {m.subject && <Box component="span" sx={{ fontWeight: 600 }}>{m.subject} — </Box>}
                                    {m.message}
                                </Typography>
                            </Box>
                            <Typography sx={{ fontSize: '0.8rem', color: A.muted, flexShrink: 0, whiteSpace: 'nowrap' }}>{fmt(m.createdAt)}</Typography>
                        </Box>
                    ))
                )}

                {pages > 1 && (
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', borderTop: `1px solid ${A.border}` }}>
                        <Pagination count={pages} page={page} onChange={(_, p) => setParam('page', p > 1 ? String(p) : '')} shape="rounded" />
                    </Box>
                )}
            </Box>

            <Drawer anchor="right" open={Boolean(selected)} onClose={closeDrawer} slotProps={{ paper: { sx: { width: { xs: '100%', sm: 560 } } } }}>
                {selected && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <Stack direction="row" sx={{ alignItems: 'center', px: 3, height: 68, borderBottom: `1px solid ${A.border}` }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', flex: 1 }}>Message</Typography>
                            <Tooltip title="Mark as unread"><IconButton onClick={() => markUnread(selected)} aria-label="Mark as unread"><MarkEmailReadOutlinedIcon /></IconButton></Tooltip>
                            <Tooltip title="Delete"><IconButton onClick={() => setToDelete(selected)} aria-label="Delete"><DeleteOutlinedIcon /></IconButton></Tooltip>
                            <IconButton onClick={closeDrawer} aria-label="Close"><CloseIcon /></IconButton>
                        </Stack>
                        <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
                            <Typography sx={{ fontSize: '1.3rem', fontWeight: 600 }}>{selected.name}</Typography>
                            <Typography sx={{ color: A.muted, fontSize: '0.9rem', mb: 3 }}>{fmt(selected.createdAt)}</Typography>
                            <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: '90px 1fr', rowGap: 1, columnGap: 2, m: 0, mb: 3, '& dt': { color: A.muted, fontSize: '0.9rem' }, '& dd': { m: 0, fontSize: '0.95rem', wordBreak: 'break-word' } }}>
                                <dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd>
                                <dt>Mobile</dt><dd>{selected.mobile ? <a href={`tel:${selected.mobile.replace(/[^\d+]/g, '')}`}>{selected.mobile}</a> : '—'}</dd>
                                <dt>Subject</dt><dd>{selected.subject || '—'}</dd>
                            </Box>
                            <Box sx={{ bgcolor: '#f6f8f7', borderRadius: '12px', p: 2.5, whiteSpace: 'pre-wrap', lineHeight: 1.7, wordBreak: 'break-word' }}>{selected.message}</Box>
                        </Box>
                        <Stack direction="row" spacing={1.5} sx={{ p: 2, borderTop: `1px solid ${A.border}` }}>
                            <Button fullWidth variant="contained" disableElevation startIcon={<ReplyIcon />} href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Your message to Great Wall AAC'}`)}`} sx={{ textTransform: 'none', borderRadius: '10px', bgcolor: A.primary, '&:hover': { bgcolor: '#12632f' } }}>
                                Reply by email
                            </Button>
                        </Stack>
                    </Box>
                )}
            </Drawer>

            <ConfirmDialog open={Boolean(toDelete)} title="Delete this message?" message="This cannot be undone." onConfirm={confirmDelete} onClose={() => setToDelete(null)} busy={busy} />
        </Box>
    );
}
