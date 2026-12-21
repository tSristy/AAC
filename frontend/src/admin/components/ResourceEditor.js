'use client';
// Full-page add / edit form for one CMS record (replaces the old side drawer).
// Used by /admin/<section>/new and /admin/<section>/<id>.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { api } from '../api';
import { A, cardSx, useAdmin } from './AdminShell';
import ResourceForm from './ResourceForm';

export default function ResourceEditor({ resourceKey, config, id = null }) {
    const router = useRouter();
    const { toast } = useAdmin();
    const isNew = !id;
    const back = `/admin/${resourceKey}`;
    const singular = config.singular.toLowerCase();

    const [values, setValues] = useState(null);
    const [original, setOriginal] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isNew) {
            const start = { ...(config.defaults || {}) };
            setValues(start);
            setOriginal(JSON.stringify(start));
            setLoading(false);
            return;
        }
        let alive = true;
        api.get(`/api/admin/${resourceKey}/${id}`)
            .then((full) => {
                if (!alive) return;
                setValues(full);
                setOriginal(JSON.stringify(full));
            })
            .catch((e) => alive && setLoadError(e.message))
            .finally(() => alive && setLoading(false));
        return () => { alive = false; };
    }, [resourceKey, id, isNew, config]);

    const dirty = values !== null && JSON.stringify(values) !== original;

    const goBack = () => {
        if (dirty && !window.confirm('Discard your unsaved changes?')) return;
        router.push(back);
    };

    const save = async (e) => {
        e?.preventDefault();
        setSaving(true);
        setErrors({});
        try {
            const body = {};
            for (const f of config.fields) if (f.name && f.name in values) body[f.name] = values[f.name];
            if (isNew) await api.post(`/api/admin/${resourceKey}`, body);
            else await api.put(`/api/admin/${resourceKey}/${id}`, body);
            toast(`${config.singular} ${isNew ? 'created' : 'updated'}. The website is updated.`);
            setOriginal(JSON.stringify(values));
            router.push(back);
        } catch (err) {
            setErrors(err.fields || {});
            toast(err.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <Box sx={{ py: 12, display: 'flex', justifyContent: 'center' }}><CircularProgress sx={{ color: A.primary }} /></Box>;
    }
    if (loadError) {
        return (
            <Stack spacing={2} sx={{ py: 8, alignItems: 'flex-start' }}>
                <Typography sx={{ color: A.text }}>This {singular} could not be loaded. {loadError}</Typography>
                <Button onClick={() => router.push(back)} sx={{ textTransform: 'none' }}>Back to {config.label}</Button>
            </Stack>
        );
    }

    return (
        <Box component="form" onSubmit={save} noValidate>
            <Button startIcon={<ArrowBackIcon />} onClick={goBack} sx={{ textTransform: 'none', color: A.muted, mb: 1.5, px: 0, '&:hover': { bgcolor: 'transparent', color: A.text } }}>
                Back to {config.label}
            </Button>
            <Typography sx={{ fontWeight: 650, fontSize: { xs: '1.5rem', md: '1.75rem' }, color: A.text, mb: 3 }}>
                {isNew ? `New ${singular}` : `Edit ${singular}`}
            </Typography>

            <Box sx={{ ...cardSx, p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1000 }}>
                <ResourceForm config={config} values={values} setValues={setValues} errors={errors} isNew={isNew} />
            </Box>

            {/* Save bar stays visible while scrolling the long form */}
            <Stack
                direction="row"
                spacing={1.5}
                sx={{
                    position: 'sticky', bottom: 0, zIndex: 5, mt: 3, px: { xs: 2, md: 3 }, py: 2,
                    bgcolor: 'white', borderTop: `1px solid ${A.border}`, borderRadius: '12px',
                    justifyContent: 'flex-end', alignItems: 'center', boxShadow: '0 -4px 16px rgba(0,0,0,0.04)',
                }}
            >
                {dirty && <Typography sx={{ fontSize: '0.85rem', color: A.muted, mr: 'auto' }}>Unsaved changes</Typography>}
                <Button onClick={goBack} sx={{ textTransform: 'none' }}>Cancel</Button>
                {!config.readOnly && (
                    <Button
                        type="submit"
                        variant="contained"
                        disableElevation
                        disabled={saving}
                        startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
                        sx={{ bgcolor: A.primary, borderRadius: '10px', textTransform: 'none', px: 3, '&:hover': { bgcolor: '#12632f' } }}
                    >
                        {saving ? 'Saving…' : isNew ? `Create ${singular}` : 'Save changes'}
                    </Button>
                )}
            </Stack>
        </Box>
    );
}
