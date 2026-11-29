'use client';
import { useState } from 'react';
import { Box, Button, CircularProgress, Grid, TextField, Typography } from '@mui/material';
import { api } from '@/admin/api';
import { A, cardSx, PageHeader, useAdmin } from '@/admin/components/AdminShell';

const inputSx = { '& .MuiOutlinedInput-root': { borderRadius: '10px' } };

export default function AccountPage() {
    const { admin, setAdmin, toast } = useAdmin();
    const [form, setForm] = useState({ name: admin?.name || '', username: admin?.username || '', currentPassword: '', newPassword: '', confirm: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const save = async (e) => {
        e.preventDefault();
        const errs = {};
        if (!form.currentPassword) errs.currentPassword = 'Enter your current password to save changes.';
        if (form.newPassword && form.newPassword.length < 8) errs.newPassword = 'At least 8 characters.';
        if (form.newPassword !== form.confirm) errs.confirm = 'Passwords do not match.';
        setErrors(errs);
        if (Object.keys(errs).length) return;

        setSaving(true);
        try {
            const res = await api.put('/api/auth/account', { name: form.name, username: form.username, currentPassword: form.currentPassword, newPassword: form.newPassword || undefined });
            setAdmin(res.admin);
            setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirm: '' }));
            toast(form.newPassword ? 'Saved. Your password has been changed.' : 'Account details saved.');
        } catch (err) {
            setErrors(err.fields || {});
            toast(err.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 760 }}>
            <PageHeader title="Account" description="Change your name, username or password." />
            <Box component="form" onSubmit={save} noValidate sx={{ ...cardSx, p: { xs: 2, sm: 3 } }}>
                <Typography sx={{ fontWeight: 600, mb: 2 }}>Profile</Typography>
                <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Display name" value={form.name} onChange={set('name')} sx={inputSx} /></Grid>
                    <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Username" value={form.username} onChange={set('username')} error={Boolean(errors.username)} helperText={errors.username || 'Used to sign in.'} sx={inputSx} autoComplete="username" /></Grid>
                </Grid>
                <Typography sx={{ fontWeight: 600, mt: 4, mb: 2 }}>Change password</Typography>
                <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="password" label="New password" value={form.newPassword} onChange={set('newPassword')} error={Boolean(errors.newPassword)} helperText={errors.newPassword || 'Leave empty to keep your current password.'} sx={inputSx} autoComplete="new-password" /></Grid>
                    <Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth type="password" label="Confirm new password" value={form.confirm} onChange={set('confirm')} error={Boolean(errors.confirm)} helperText={errors.confirm} sx={inputSx} autoComplete="new-password" /></Grid>
                </Grid>
                <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${A.border}` }}>
                    <Grid container spacing={2.5} sx={{ alignItems: 'center' }}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField fullWidth required type="password" label="Current password" value={form.currentPassword} onChange={set('currentPassword')} error={Boolean(errors.currentPassword)} helperText={errors.currentPassword || 'Required to save any change.'} sx={inputSx} autoComplete="current-password" />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', justifyContent: { sm: 'flex-end' } }}>
                            <Button type="submit" variant="contained" disableElevation disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null} sx={{ bgcolor: A.primary, borderRadius: '10px', textTransform: 'none', px: 3, height: 44, '&:hover': { bgcolor: '#12632f' } }}>
                                Save changes
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </Box>
    );
}
