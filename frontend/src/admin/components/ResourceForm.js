'use client';
import { useEffect, useState } from 'react';
import {
    Autocomplete, Box, Button, FormControlLabel, Grid, IconButton, MenuItem, Stack, Switch, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { api } from '../api';
import { A } from './AdminShell';
import { ImageField, PdfField, VideoField } from './fields/UploadFields';
import RichTextEditor from './fields/RichTextEditor';

const inputSx = { '& .MuiOutlinedInput-root': { borderRadius: '10px', bgcolor: 'white' } };

// <input type="datetime-local"> wants local time without a timezone
const toLocalInput = (v) => {
    if (!v) return '';
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return '';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

function useOptions(source) {
    const [opts, setOpts] = useState([]);
    useEffect(() => {
        if (!source) return;
        let alive = true;
        const path = source === 'products' ? '/api/admin/options/products' : `/api/admin/options/${source}`;
        api.get(path).then((r) => alive && setOpts(r.items)).catch(() => {});
        return () => { alive = false; };
    }, [source]);
    return opts;
}

function AutocompleteField({ field, value, onChange, error }) {
    const loaded = useOptions(field.optionsFrom);
    const options = [...new Set([...(field.options || []), ...loaded])];
    return (
        <Autocomplete
            freeSolo
            options={options}
            value={value || ''}
            onChange={(_, v) => onChange(v || '')}
            onInputChange={(_, v, reason) => reason === 'input' && onChange(v)}
            renderInput={(params) => <TextField {...params} label={field.label} required={field.required} error={Boolean(error)} helperText={error || field.help} sx={inputSx} />}
        />
    );
}

function ProductSelect({ field, value, onChange, error }) {
    const products = useOptions('products');
    return (
        <TextField select fullWidth label={field.label} value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} error={Boolean(error)} helperText={error || field.help} sx={inputSx}>
            <MenuItem value="">General (FAQ page only)</MenuItem>
            {products.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
        </TextField>
    );
}

// Child rows shown as a table (used for technical specifications): one line per row, cells are the inputs.
function TableChildrenField({ field, value = [], onChange, errors, prefix }) {
    const items = value || [];
    const update = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
    const remove = (i) => onChange(items.filter((_, j) => j !== i));
    const move = (i, dir) => {
        const next = [...items];
        const [it] = next.splice(i, 1);
        next.splice(i + dir, 0, it);
        onChange(next);
    };
    const cols = '48px 1fr 1fr 120px';

    return (
        <Box sx={{ border: `1px solid ${A.border}`, borderRadius: '12px', overflow: 'hidden', bgcolor: 'white' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1.5, px: 2, py: 1.25, bgcolor: '#eef3f0', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: A.text }}>
                <span>#</span>
                {field.fields.map((f) => <span key={f.name}>{f.label}</span>)}
                <span style={{ textAlign: 'right' }}>Actions</span>
            </Box>

            {items.length === 0 && (
                <Typography sx={{ px: 2, py: 2, color: A.muted, fontSize: '0.9rem' }}>No {field.itemLabel.toLowerCase()}s yet. Click “Add” below.</Typography>
            )}

            {items.map((item, i) => (
                <Box
                    key={item.id || `new-${i}`}
                    sx={{ display: 'grid', gridTemplateColumns: cols, gap: 1.5, alignItems: 'center', px: 2, py: 1.25, borderTop: `1px solid ${A.border}`, '&:hover': { bgcolor: '#fbfcfb' } }}
                >
                    <Typography sx={{ color: A.muted, fontSize: '0.9rem' }}>{i + 1}</Typography>
                    {field.fields.map((f) => (
                        <FieldInput
                            key={f.name}
                            field={{ ...f, label: undefined, required: false }}
                            value={item[f.name]}
                            onChange={(v) => update(i, { [f.name]: v })}
                            error={errors[`${prefix}.${i}.${f.name}`]}
                        />
                    ))}
                    <Stack direction="row" spacing={0.25} sx={{ justifyContent: 'flex-end' }}>
                        <Tooltip title="Move up"><span><IconButton size="small" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUpwardIcon fontSize="small" /></IconButton></span></Tooltip>
                        <Tooltip title="Move down"><span><IconButton size="small" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDownwardIcon fontSize="small" /></IconButton></span></Tooltip>
                        <Tooltip title="Remove row"><IconButton size="small" onClick={() => remove(i)} aria-label="Remove row"><DeleteOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                    </Stack>
                </Box>
            ))}

            <Box sx={{ px: 2, py: 1.5, borderTop: `1px solid ${A.border}`, bgcolor: '#fbfcfb' }}>
                <Button startIcon={<AddIcon />} onClick={() => onChange([...items, {}])} variant="outlined" sx={{ borderRadius: '10px', textTransform: 'none' }}>
                    Add {field.itemLabel.toLowerCase()}
                </Button>
            </Box>
        </Box>
    );
}

function ChildrenField({ field, value = [], onChange, errors, prefix }) {
    if (field.layout === 'table') return <TableChildrenField field={field} value={value} onChange={onChange} errors={errors} prefix={prefix} />;
    const items = value || [];
    const update = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
    const remove = (i) => onChange(items.filter((_, j) => j !== i));
    const move = (i, dir) => {
        const next = [...items];
        const [it] = next.splice(i, 1);
        next.splice(i + dir, 0, it);
        onChange(next);
    };

    return (
        <Stack spacing={2}>
            {items.length === 0 && <Typography sx={{ color: A.muted, fontSize: '0.9rem' }}>No {field.itemLabel.toLowerCase()}s yet.</Typography>}
            {items.map((item, i) => (
                 
                <Box key={item.id || `new-${i}`} sx={{ border: `1px solid ${A.border}`, borderRadius: '12px', p: 2, bgcolor: '#fbfcfb' }}>
                    <Stack direction="row" sx={{ alignItems: 'center', mb: 1.5 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', flex: 1 }}>{field.itemLabel} {i + 1}</Typography>
                        <Tooltip title="Move up"><span><IconButton size="small" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUpwardIcon fontSize="small" /></IconButton></span></Tooltip>
                        <Tooltip title="Move down"><span><IconButton size="small" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDownwardIcon fontSize="small" /></IconButton></span></Tooltip>
                        <Tooltip title="Remove"><IconButton size="small" onClick={() => remove(i)} aria-label={`Remove ${field.itemLabel}`}><DeleteOutlinedIcon fontSize="small" /></IconButton></Tooltip>
                    </Stack>
                    <Grid container spacing={2}>
                        {field.fields.map((f) => (
                            <Grid key={f.name} size={{ xs: 12, sm: f.type === 'image' ? 'auto' : 12 }}>
                                <FieldInput field={f} value={item[f.name]} onChange={(v) => update(i, { [f.name]: v })} error={errors[`${prefix}.${i}.${f.name}`]} />
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            ))}
            <Box>
                <Button startIcon={<AddIcon />} onClick={() => onChange([...items, {}])} variant="outlined" sx={{ borderRadius: '10px', textTransform: 'none' }}>
                    Add {field.itemLabel.toLowerCase()}
                </Button>
            </Box>
        </Stack>
    );
}

export function FieldInput({ field, value, onChange, error, errors = {} }) {
    const common = { fullWidth: true, label: field.label, required: field.required, error: Boolean(error), helperText: error || field.help, placeholder: field.placeholder, sx: inputSx };

    switch (field.type) {
        case 'text':
            return <TextField {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
        case 'textarea':
            return <TextField {...common} multiline minRows={field.rows || 3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
        case 'number':
            return <TextField {...common} type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
        case 'date':
            return <TextField {...common} type="date" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value || null)} slotProps={{ inputLabel: { shrink: true } }} />;
        case 'datetime':
            return <TextField {...common} type="datetime-local" value={toLocalInput(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} slotProps={{ inputLabel: { shrink: true } }} />;
        case 'select':
            return (
                <TextField {...common} select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
                    {field.options.map((o) => {
                        const [v, l] = Array.isArray(o) ? o : [o, o];
                        return <MenuItem key={v} value={v}>{l}</MenuItem>;
                    })}
                </TextField>
            );
        case 'autocomplete':
            return <AutocompleteField field={field} value={value} onChange={onChange} error={error} />;
        case 'product':
            return <ProductSelect field={field} value={value} onChange={onChange} error={error} />;
        case 'view':
            // Read-only details (e.g. what an applicant typed on the website)
            return <TextField {...common} required={false} multiline={Boolean(field.multiline)} minRows={field.multiline ? 4 : undefined} value={value ?? ''} error={false} helperText={undefined} slotProps={{ input: { readOnly: true } }} />;
        case 'link':
            return (
                <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{field.label}</Typography>
                    {value ? (
                        <a href={value} target="_blank" rel="noopener noreferrer" style={{ color: '#187b3d', fontWeight: 600 }}>{field.linkText || 'Open file'}</a>
                    ) : (
                        <Typography variant="body2" color="text.secondary">Not provided</Typography>
                    )}
                </Box>
            );
        case 'switch':
            return (
                <Box>
                    <FormControlLabel
                        control={<Switch checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} color="success" />}
                        label={field.label}
                        sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.95rem' } }}
                    />
                    {field.help && <Typography variant="caption" color="text.secondary" display="block">{field.help}</Typography>}
                </Box>
            );
        case 'image':
            return <ImageField {...field} value={value} onChange={onChange} error={error} />;
        case 'pdf':
            return <PdfField {...field} value={value} onChange={onChange} error={error} />;
        case 'video':
            return <VideoField {...field} value={value} onChange={onChange} error={error} />;
        case 'richtext':
            return <RichTextEditor label={field.label} value={value} onChange={onChange} error={error} help={field.help} />;
        case 'children':
            return <ChildrenField field={field} value={value} onChange={onChange} errors={errors} prefix={field.name} />;
        default:
            return null;
    }
}

export default function ResourceForm({ config, values, setValues, errors, isNew }) {
    return (
        <Grid container spacing={2.5}>
            {config.fields.map((f, i) => {
                if (f.section) {
                    return (
                         
                        <Grid size={12} key={`s-${i}`} sx={{ pt: i ? 2 : 0 }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '1rem', color: A.text }}>{f.section}</Typography>
                            {f.help && <Typography variant="body2" color="text.secondary">{f.help}</Typography>}
                        </Grid>
                    );
                }
                if (f.editOnly && isNew) return null;
                const size = f.third ? { xs: 12, sm: 4 } : f.half ? { xs: 12, sm: 6 } : 12;
                return (
                    <Grid size={size} key={f.name}>
                        <FieldInput field={f} value={values[f.name]} onChange={(v) => setValues((prev) => ({ ...prev, [f.name]: v }))} error={errors[f.name]} errors={errors} />
                    </Grid>
                );
            })}
        </Grid>
    );
}
