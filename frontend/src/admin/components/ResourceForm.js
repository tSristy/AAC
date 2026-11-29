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
import { ImageField, PdfField } from './fields/UploadFields';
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

function ChildrenField({ field, value = [], onChange, errors, prefix }) {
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
