'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    Box, Button, Chip, CircularProgress, Drawer, IconButton, MenuItem, Pagination, Skeleton, Stack, Switch, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { api } from '../api';
import { A, cardSx, PageHeader, useAdmin } from './AdminShell';
import ResourceForm from './ResourceForm';
import ConfirmDialog from './ConfirmDialog';

const PAGE_SIZE = 25;

function Thumb({ src, shape, fit }) {
    const wide = shape === 'wide';
    const round = shape === 'round';
    return (
        <Box sx={{ width: wide ? 88 : 52, height: 52, borderRadius: round ? '50%' : '10px', overflow: 'hidden', bgcolor: '#eef2f0', flexShrink: 0, border: `1px solid ${A.border}` }}>
            {src ? <Box component="img" src={src} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: fit || 'cover', display: 'block', bgcolor: fit === 'contain' ? 'white' : 'transparent' }} /> : null}
        </Box>
    );
}

function StatusChip({ chip }) {
    const colors = {
        success: { bg: 'rgba(24,123,61,0.1)', fg: A.primary },
        info: { bg: 'rgba(33,111,219,0.09)', fg: '#1f5fbf' },
        default: { bg: '#eef1ef', fg: '#56615b' },
    };
    const c = colors[chip.color] || colors.default;
    return <Chip size="small" label={chip.label} sx={{ bgcolor: c.bg, color: c.fg, fontWeight: 500, textTransform: 'capitalize', borderRadius: '6px', height: 24 }} />;
}

export default function ResourcePage({ resourceKey, config }) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const { toast } = useAdmin();

    const q = params.get('q') || '';
    const page = Number(params.get('page')) || 1;
    const filterValues = Object.fromEntries((config.filters || []).map((f) => [f.name, params.get(f.name) || '']));
    const filterKey = JSON.stringify(filterValues);
    const canReorder = config.sortable && !q && Object.values(filterValues).every((v) => !v);
    const pageSize = canReorder ? 200 : PAGE_SIZE;

    const [data, setData] = useState({ items: [], total: 0 });
    const [reloadToken, setReloadToken] = useState(0);
    const requestKey = JSON.stringify([page, pageSize, q, filterKey, reloadToken]);
    const [loadedKey, setLoadedKey] = useState(null);
    const loading = loadedKey !== requestKey;
    const [editor, setEditor] = useState(null); // { id|null, values, original }
    const [loadingRecord, setLoadingRecord] = useState(false);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [filterOptions, setFilterOptions] = useState({});
    const dragFrom = useRef(null);
    const [dragOver, setDragOver] = useState(null);

    const statusField = config.fields.find((f) => f.name === 'isActive' || f.name === 'isPublished')?.name;

    const load = useCallback(() => setReloadToken((t) => t + 1), [setReloadToken]);

    useEffect(() => {
        let alive = true;
        const [pg, size, search, filters] = JSON.parse(requestKey);
        const qs = new URLSearchParams({ page: String(pg), pageSize: String(size) });
        if (search) qs.set('q', search);
        Object.entries(JSON.parse(filters)).forEach(([k, v]) => v && qs.set(k, v));
        api.get(`/api/admin/${resourceKey}?${qs}`)
            .then((res) => alive && setData(res))
            .catch((e) => alive && toast(e.message, 'error'))
            .finally(() => alive && setLoadedKey(requestKey));
        return () => { alive = false; };
    }, [resourceKey, requestKey, toast]);

    // Filter dropdowns that load their options (e.g. FAQ → products)
    useEffect(() => {
        (config.filters || []).filter((f) => f.optionsFrom === 'products').forEach((f) => {
            api.get('/api/admin/options/products').then((r) => setFilterOptions((o) => ({ ...o, [f.name]: r.items.map((p) => [String(p.id), p.name]) }))).catch(() => {});
        });
    }, [config.filters]);

    const setParam = (key, value) => {
        const next = new URLSearchParams(params.toString());
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        router.push(`${pathname}${next.toString() ? `?${next}` : ''}`);
    };

    /* ── Editor ── */
    const openNew = () => {
        setErrors({});
        const values = { ...(config.defaults || {}) };
        setEditor({ id: null, values, original: JSON.stringify(values) });
    };

    const openEdit = async (row) => {
        setErrors({});
        setLoadingRecord(true);
        setEditor({ id: row.id, values: row, original: JSON.stringify(row) });
        try {
            const full = await api.get(`/api/admin/${resourceKey}/${row.id}`);
            setEditor({ id: row.id, values: full, original: JSON.stringify(full) });
        } catch (e) {
            toast(e.message, 'error');
            setEditor(null);
        } finally {
            setLoadingRecord(false);
        }
    };

    const closeEditor = () => {
        if (editor && JSON.stringify(editor.values) !== editor.original) {
             
            if (!window.confirm('Discard your unsaved changes?')) return;
        }
        setEditor(null);
    };

    const setValues = (updater) => setEditor((ed) => ({ ...ed, values: typeof updater === 'function' ? updater(ed.values) : updater }));

    const save = async (e) => {
        e?.preventDefault();
        setSaving(true);
        setErrors({});
        try {
            const body = {};
            for (const f of config.fields) if (f.name && f.name in editor.values) body[f.name] = editor.values[f.name];
            if (editor.id) await api.put(`/api/admin/${resourceKey}/${editor.id}`, body);
            else await api.post(`/api/admin/${resourceKey}`, body);
            toast(`${config.singular} ${editor.id ? 'updated' : 'created'}. The website is updated.`);
            setEditor(null);
            load();
        } catch (err) {
            setErrors(err.fields || {});
            toast(err.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await api.del(`/api/admin/${resourceKey}/${toDelete.id}`);
            toast(`${config.singular} deleted.`);
            setToDelete(null);
            load();
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setDeleting(false);
        }
    };

    const toggleStatus = async (row) => {
        const value = !row[statusField];
        setData((d) => ({ ...d, items: d.items.map((it) => (it.id === row.id ? { ...it, [statusField]: value } : it)) }));
        try {
            await api.put(`/api/admin/${resourceKey}/${row.id}`, { [statusField]: value });
            toast(value ? 'Now visible on the website.' : 'Hidden from the website.');
        } catch (e) {
            toast(e.message, 'error');
            load();
        }
    };

    /* ── Drag to reorder ── */
    const onDrop = async (toIndex) => {
        const from = dragFrom.current;
        dragFrom.current = null;
        setDragOver(null);
        if (from === null || from === toIndex) return;
        const items = [...data.items];
        const [moved] = items.splice(from, 1);
        items.splice(toIndex, 0, moved);
        setData((d) => ({ ...d, items }));
        try {
            await api.put(`/api/admin/${resourceKey}/reorder`, { ids: items.map((i) => i.id) });
            toast('Order saved.');
        } catch (e) {
            toast(e.message, 'error');
            load();
        }
    };

    const isDirty = editor && JSON.stringify(editor.values) !== editor.original;
    const pages = Math.ceil(data.total / pageSize);
    const extraColumns = config.columns || [];
    const titleOf = useMemo(() => (row) => row[config.title] || '(untitled)', [config.title]);

    return (
        <Box>
            <PageHeader
                title={config.label}
                description={config.description}
                actions={
                    <Button variant="contained" disableElevation startIcon={<AddIcon />} onClick={openNew} sx={{ bgcolor: A.text, borderRadius: '10px', textTransform: 'none', px: 2.5, height: 42, '&:hover': { bgcolor: '#000' } }}>
                        Add {config.singular.toLowerCase()}
                    </Button>
                }
            />

            <Box sx={{ ...cardSx, overflow: 'hidden' }}>
                {/* Toolbar */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ p: 2, borderBottom: `1px solid ${A.border}`, alignItems: { sm: 'center' } }}>
                    <Typography sx={{ fontWeight: 600, flex: 1 }}>
                        {loading ? 'Loading…' : `${data.total} ${data.total === 1 ? config.singular.toLowerCase() : 'items'}`}
                        {q && <Box component="span" sx={{ fontWeight: 400, color: A.muted }}> matching “{q}”</Box>}
                    </Typography>
                    {q && <Button size="small" onClick={() => setParam('q', '')} sx={{ textTransform: 'none' }}>Clear search</Button>}
                    {(config.filters || []).map((f) => {
                        const opts = [...(f.extra || []), ...(f.options ? f.options.map((o) => (Array.isArray(o) ? o : [o, o])) : filterOptions[f.name] || [])];
                        return (
                            <TextField key={f.name} select size="small" label={f.label} value={filterValues[f.name]} onChange={(e) => setParam(f.name, e.target.value)} sx={{ minWidth: 170, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}>
                                <MenuItem value="">{f.allLabel || 'All'}</MenuItem>
                                {opts.map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
                            </TextField>
                        );
                    })}
                </Stack>

                {canReorder && data.items.length > 1 && (
                    <Typography sx={{ px: 2, py: 1, fontSize: '0.8rem', color: A.muted, bgcolor: '#fafbfa', borderBottom: `1px solid ${A.border}` }}>
                        Tip: drag the <DragIndicatorIcon sx={{ fontSize: 14, verticalAlign: 'middle' }} /> handle to change the order on the website.
                    </Typography>
                )}

                {/* Rows */}
                {loading && data.items.length === 0 ? (
                    <Stack spacing={0}>
                        {[0, 1, 2, 3].map((i) => (
                            <Stack key={i} direction="row" spacing={2} sx={{ p: 2, borderBottom: `1px solid ${A.border}`, alignItems: 'center' }}>
                                <Skeleton variant="rounded" width={52} height={52} />
                                <Box sx={{ flex: 1 }}><Skeleton width="40%" /><Skeleton width="25%" /></Box>
                            </Stack>
                        ))}
                    </Stack>
                ) : data.items.length === 0 ? (
                    <Stack sx={{ py: 8, alignItems: 'center', color: A.muted }} spacing={1}>
                        <InboxOutlinedIcon sx={{ fontSize: 44, color: '#c3ccc7' }} />
                        <Typography fontWeight={500} color={A.text}>{q ? 'Nothing matches your search.' : `No ${config.label.toLowerCase()} yet.`}</Typography>
                        {!q && <Button startIcon={<AddIcon />} onClick={openNew} sx={{ textTransform: 'none' }}>Add the first one</Button>}
                    </Stack>
                ) : (
                    <Box sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity .2s' }}>
                        {data.items.map((row, index) => {
                            const chips = config.chips?.(row) || [];
                            const viewUrl = config.viewUrl?.(row);
                            return (
                                <Box
                                    key={row.id}
                                    draggable={canReorder}
                                    onDragStart={(e) => { dragFrom.current = index; e.dataTransfer.effectAllowed = 'move'; }}
                                    onDragOver={(e) => { if (canReorder) { e.preventDefault(); setDragOver(index); } }}
                                    onDragLeave={() => setDragOver((v) => (v === index ? null : v))}
                                    onDrop={() => onDrop(index)}
                                    onDragEnd={() => { dragFrom.current = null; setDragOver(null); }}
                                    sx={{
                                        display: 'flex',
                                        alignItems: { xs: 'flex-start', md: 'center' },
                                        gap: 2,
                                        px: 2,
                                        py: 1.5,
                                        borderBottom: `1px solid ${A.border}`,
                                        borderTop: dragOver === index ? `2px solid ${A.primary}` : '2px solid transparent',
                                        bgcolor: 'white',
                                        transition: 'background-color .15s',
                                        '&:hover': { bgcolor: '#fafcfb' },
                                        '&:last-of-type': { borderBottom: 0 },
                                    }}
                                >
                                    {canReorder && (
                                        <Box sx={{ color: '#a5afa9', cursor: 'grab', display: 'flex', alignSelf: 'center' }} aria-hidden="true">
                                            <DragIndicatorIcon fontSize="small" />
                                        </Box>
                                    )}
                                    {config.thumb && <Thumb src={row[config.thumb]} shape={config.thumbShape} fit={config.thumbFit} />}

                                    <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => openEdit(row)}>
                                        <Typography sx={{ fontWeight: 500, color: A.text, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                            {titleOf(row)}
                                        </Typography>
                                        {config.subtitle?.(row) && (
                                            <Typography noWrap sx={{ fontSize: '0.85rem', color: A.muted }}>{config.subtitle(row)}</Typography>
                                        )}
                                        <Stack direction="row" useFlexGap sx={{ mt: 0.75, flexWrap: 'wrap', gap: 0.75, display: { md: 'none' } }}>
                                            {chips.map((c) => <StatusChip key={c.label} chip={c} />)}
                                        </Stack>
                                    </Box>

                                    <Stack direction="row" useFlexGap sx={{ display: { xs: 'none', md: 'flex' }, flexShrink: 0, maxWidth: 300, flexWrap: 'wrap', gap: 0.75, justifyContent: 'flex-end' }}>
                                        {chips.map((c) => <StatusChip key={c.label} chip={c} />)}
                                    </Stack>
                                    {extraColumns.map((col) => (
                                        <Box key={col.label} sx={{ display: { xs: 'none', lg: 'block' }, width: 220, flexShrink: 0, fontSize: '0.85rem', color: A.muted, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {col.render(row)}
                                        </Box>
                                    ))}

                                    <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0, alignItems: 'center' }}>
                                        {statusField && (
                                            <Tooltip title={row[statusField] ? 'Visible on website — click to hide' : 'Hidden — click to show'}>
                                                <Switch size="small" color="success" checked={Boolean(row[statusField])} onChange={() => toggleStatus(row)} inputProps={{ 'aria-label': 'Visible on website' }} />
                                            </Tooltip>
                                        )}
                                        {viewUrl && (
                                            <Tooltip title="View on website">
                                                <IconButton size="small" component="a" href={viewUrl} target="_blank" rel="noopener noreferrer" aria-label="View on website" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}><OpenInNewIcon fontSize="small" /></IconButton>
                                            </Tooltip>
                                        )}
                                        <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(row)} aria-label="Edit"><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                                        <Tooltip title="Delete"><IconButton size="small" onClick={() => setToDelete(row)} aria-label="Delete"><DeleteOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                                    </Stack>
                                </Box>
                            );
                        })}
                    </Box>
                )}

                {pages > 1 && (
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', borderTop: `1px solid ${A.border}` }}>
                        <Pagination count={pages} page={page} onChange={(_, p) => setParam('page', p > 1 ? String(p) : '')} shape="rounded" />
                    </Box>
                )}
            </Box>

            {/* Add / edit drawer */}
            <Drawer
                anchor="right"
                open={Boolean(editor)}
                onClose={closeEditor}
                slotProps={{ paper: { sx: { width: { xs: '100%', md: config.drawerWidth || 640 }, bgcolor: A.bg } } }}
            >
                {editor && (
                    <Box component="form" onSubmit={save} noValidate sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <Stack direction="row" sx={{ alignItems: 'center', px: 3, height: 68, bgcolor: 'white', borderBottom: `1px solid ${A.border}`, flexShrink: 0 }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '1.15rem', flex: 1 }} noWrap>
                                {editor.id ? `Edit ${config.singular.toLowerCase()}` : `New ${config.singular.toLowerCase()}`}
                            </Typography>
                            <IconButton onClick={closeEditor} aria-label="Close"><CloseIcon /></IconButton>
                        </Stack>

                        <Box sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, sm: 3 } }}>
                            {loadingRecord ? (
                                <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}><CircularProgress sx={{ color: A.primary }} /></Box>
                            ) : (
                                <Box sx={{ ...cardSx, p: { xs: 2, sm: 3 } }}>
                                    <ResourceForm config={config} values={editor.values} setValues={setValues} errors={errors} isNew={!editor.id} />
                                </Box>
                            )}
                        </Box>

                        <Stack direction="row" spacing={1.5} sx={{ px: 3, py: 2, bgcolor: 'white', borderTop: `1px solid ${A.border}`, justifyContent: 'flex-end', alignItems: 'center', flexShrink: 0 }}>
                            {isDirty && <Typography sx={{ fontSize: '0.85rem', color: A.muted, mr: 'auto' }}>Unsaved changes</Typography>}
                            <Button onClick={closeEditor} sx={{ textTransform: 'none' }}>Cancel</Button>
                            <Button
                                type="submit"
                                variant="contained"
                                disableElevation
                                disabled={saving || loadingRecord}
                                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
                                sx={{ bgcolor: A.primary, borderRadius: '10px', textTransform: 'none', px: 3, '&:hover': { bgcolor: '#12632f' } }}
                            >
                                {saving ? 'Saving…' : editor.id ? 'Save changes' : `Create ${config.singular.toLowerCase()}`}
                            </Button>
                        </Stack>
                    </Box>
                )}
            </Drawer>

            <ConfirmDialog
                open={Boolean(toDelete)}
                title={`Delete this ${config.singular.toLowerCase()}?`}
                message={toDelete ? `“${titleOf(toDelete)}” will be removed from the website. This cannot be undone.` : ''}
                onConfirm={confirmDelete}
                onClose={() => setToDelete(null)}
                busy={deleting}
            />
        </Box>
    );
}
