'use client';
// Image and PDF upload fields. Files go to the API, which converts images to WebP
// and returns the stored URL — that URL is what gets saved with the record.
import { useRef, useState } from 'react';
import { Box, Button, CircularProgress, FormHelperText, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { api } from '../../api';
import { A } from '../AdminShell';

const kb = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

function useUpload(kind, preset, onChange) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const upload = async (file) => {
        if (!file) return;
        setError('');
        setInfo('');
        setBusy(true);
        try {
            const res = await api.upload(file, { kind, preset });
            onChange(res.url);
            setInfo(kind === 'image' ? `Uploaded ${kb(file.size)} → saved as WebP ${kb(res.size)} (${res.width}×${res.height})` : `Uploaded ${kb(res.size)}`);
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };
    return { busy, error, info, upload };
}

function DropZone({ onFile, accept, children, disabled, sx }) {
    const input = useRef(null);
    const [over, setOver] = useState(false);
    return (
        <Box
            role="button"
            tabIndex={0}
            onClick={() => !disabled && input.current?.click()}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) onFile(e.dataTransfer.files?.[0]); }}
            sx={{
                position: 'relative',
                border: `1.5px dashed ${over ? A.primary : '#cfd8d3'}`,
                bgcolor: over ? 'rgba(24,123,61,0.05)' : '#f8faf9',
                borderRadius: '12px',
                cursor: disabled ? 'default' : 'pointer',
                overflow: 'hidden',
                transition: 'border-color .15s, background-color .15s',
                '&:hover': { borderColor: A.primary },
                '&:focus-visible': { outline: `2px solid ${A.primary}`, outlineOffset: 2 },
                ...sx,
            }}
        >
            <input ref={input} type="file" accept={accept} hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
            {children}
        </Box>
    );
}

export function ImageField({ label, value, onChange, preset = 'large', aspect = '16 / 9', fit = 'cover', round = false, compact = false, help, error, required }) {
    const { busy, error: upErr, info, upload } = useUpload('image', preset, onChange);
    const size = compact ? 120 : '100%';

    return (
        <Box>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, mb: 0.75, color: A.text }}>
                {label}{required && ' *'}
            </Typography>
            <Stack direction={compact ? 'row' : 'column'} spacing={compact ? 2 : 0} sx={{ alignItems: compact ? 'center' : 'stretch' }}>
                <DropZone onFile={upload} accept="image/*" disabled={busy} sx={{ width: size, aspectRatio: aspect, maxHeight: compact ? 120 : 320, borderRadius: round ? '50%' : '12px', flexShrink: 0 }}>
                    {value ? (
                        <Box component="img" src={value} alt="" sx={{ width: '100%', height: '100%', objectFit: fit, display: 'block', bgcolor: fit === 'contain' ? 'white' : 'transparent' }} />
                    ) : (
                        <Stack sx={{ height: '100%', alignItems: 'center', justifyContent: 'center', color: A.muted, p: 1, textAlign: 'center' }} spacing={0.5}>
                            <CloudUploadOutlinedIcon />
                            {!compact && <Typography variant="body2">Click or drop an image here</Typography>}
                        </Stack>
                    )}
                    {busy && (
                        <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <CircularProgress size={28} sx={{ color: A.primary }} />
                        </Box>
                    )}
                </DropZone>
                <Box sx={{ mt: compact ? 0 : 1, minWidth: 0 }}>
                    {value && (
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary">Click the image to replace it.</Typography>
                            <Tooltip title="Remove image">
                                <IconButton size="small" onClick={() => onChange(null)} aria-label="Remove image"><DeleteOutlinedIcon fontSize="small" /></IconButton>
                            </Tooltip>
                        </Stack>
                    )}
                    {info && <FormHelperText sx={{ color: A.primary, m: 0 }}>{info}</FormHelperText>}
                    {(upErr || error) && <FormHelperText error sx={{ m: 0 }}>{upErr || error}</FormHelperText>}
                    {help && !upErr && !error && <FormHelperText sx={{ m: 0 }}>{help}</FormHelperText>}
                </Box>
            </Stack>
        </Box>
    );
}

// Video upload (MP4 or WebM, max 50 MB). Shown on the homepage banner: muted, autoplay, loop.
export function VideoField({ label, value, onChange, help, error, required }) {
    const { busy, error: upErr, info, upload } = useUpload('video', 'large', onChange);
    const name = value ? decodeURIComponent(value.split('/').pop()) : '';
    return (
        <Box>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, mb: 0.75, color: A.text }}>{label}{required && ' *'}</Typography>
            <DropZone onFile={upload} accept="video/mp4,video/webm" disabled={busy} sx={{ p: value ? 1 : 2 }}>
                {value ? (
                    <Box component="video" src={value} muted controls playsInline preload="metadata" sx={{ width: '100%', maxHeight: 220, display: 'block', borderRadius: '8px', bgcolor: '#000' }} />
                ) : (
                    <Stack sx={{ alignItems: 'center', color: A.muted, py: 2 }} spacing={0.5}>
                        {busy ? <CircularProgress size={22} sx={{ color: A.primary }} /> : <CloudUploadOutlinedIcon />}
                        <Typography variant="body2">Click or drop an MP4 / WebM video here</Typography>
                    </Stack>
                )}
            </DropZone>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.5 }}>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1 }}>{value ? `${name} · click the box to replace` : 'MP4 or WebM, max 50 MB'}</Typography>
                {value && (
                    <Tooltip title="Remove video">
                        <IconButton size="small" onClick={() => onChange(null)} aria-label="Remove video"><DeleteOutlinedIcon fontSize="small" /></IconButton>
                    </Tooltip>
                )}
            </Stack>
            {busy && <FormHelperText>Uploading…</FormHelperText>}
            {info && <FormHelperText sx={{ color: A.primary }}>{info}</FormHelperText>}
            {(upErr || error) && <FormHelperText error>{upErr || error}</FormHelperText>}
            {help && !upErr && !error && <FormHelperText>{help}</FormHelperText>}
        </Box>
    );
}

export function PdfField({ label, value, onChange, help, error, required }) {
    const { busy, error: upErr, info, upload } = useUpload('pdf', 'large', onChange);
    const name = value ? decodeURIComponent(value.split('/').pop()) : '';
    return (
        <Box>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, mb: 0.75, color: A.text }}>{label}{required && ' *'}</Typography>
            <DropZone onFile={upload} accept="application/pdf" disabled={busy} sx={{ p: 2 }}>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: '10px', bgcolor: 'rgba(24,123,61,0.1)', color: A.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {busy ? <CircularProgress size={22} sx={{ color: A.primary }} /> : <PictureAsPdfOutlinedIcon />}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography noWrap fontWeight={500}>{value ? name : 'Click or drop a PDF here'}</Typography>
                        <Typography variant="body2" color="text.secondary">{value ? 'Click to replace' : 'PDF up to 20 MB'}</Typography>
                    </Box>
                    {value && (
                        <Button size="small" endIcon={<OpenInNewIcon />} href={value} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} sx={{ textTransform: 'none' }}>
                            Open
                        </Button>
                    )}
                </Stack>
            </DropZone>
            {info && <FormHelperText sx={{ color: A.primary }}>{info}</FormHelperText>}
            {(upErr || error) && <FormHelperText error>{upErr || error}</FormHelperText>}
            {help && !upErr && !error && <FormHelperText>{help}</FormHelperText>}
        </Box>
    );
}
