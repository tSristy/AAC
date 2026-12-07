'use client';
import { useState } from 'react';
import { Alert, Autocomplete, Box, Button, Grid, Stack, MenuItem, TextField, Typography } from '@mui/material';
import theme from '@/theme/theme';
import { CALC_PRODUCTS, calculateMaterials } from '@/data/products';

const fieldSx = { backgroundColor: 'white', borderRadius: 2 };
const labelSx = { fontSize: '1.1rem', color: 'white', fontWeight: '450' };
const panelSx = {
    backgroundColor: theme.palette.primary.main,
    p: { xs: 2.5, sm: 3, md: 5 },
    borderRadius: 2,
    boxShadow: 1,
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
};

function Row({ label, children, mb = 3 }) {
    return (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb, alignItems: { xs: 'stretch', md: 'center' } }}>
            <Box sx={{ width: { xs: '100%', md: '45%' }, flexShrink: 0 }}>
                <Typography sx={labelSx}>{label}</Typography>
            </Box>
            {children}
        </Stack>
    );
}

function ResultCard({ label, value }) {
    return (
        <Box sx={{ p: 2, backgroundColor: 'action.hover', borderRadius: 2 }}>
            <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', mb: 0.5 }}>{label}</Typography>
            <Typography sx={{ fontSize: '1.3rem', fontWeight: 'bold', color: theme.palette.primary.main }}>{value}</Typography>
        </Box>
    );
}

/**
 * AAC material calculator.
 * @param {'block'|'panel'} defaultProduct  product selected on load
 * @param {boolean} showProductSelect       show the Block / Panel dropdown
 */
export default function AacCalculator({ defaultProduct = 'block', showProductSelect = true }) {
    const [productKey, setProductKey] = useState(defaultProduct);
    const [wallArea, setWallArea] = useState('');
    const [size, setSize] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const product = CALC_PRODUCTS[productKey];

    const handleProductChange = (_, value) => {
        if (!value) return; // keep one option always selected
        setProductKey(value);
        setSize(null);
        setResult(null);
        setError('');
    };

    const handleCalculate = () => {
        const area = parseFloat(wallArea);
        if (isNaN(area) || area <= 0 || !size) {
            setError(`Please enter a valid wall area and select a ${product.label.toLowerCase()} size.`);
            setResult(null);
            return;
        }
        setError('');
        setResult({ ...calculateMaterials(productKey, area, size), productKey });
    };

    const resultProduct = result ? CALC_PRODUCTS[result.productKey] : null;

    return (
        <Grid container spacing={4} sx={{ alignItems: 'stretch', justifyContent: 'center' }}>
            {/* Inputs */}
            <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex' }}>
                <Box sx={panelSx}>
                    {showProductSelect && (
                        <Row label="Product">
                            <TextField
                                select
                                fullWidth
                                value={productKey}
                                onChange={(e) => handleProductChange(null, e.target.value)}
                                slotProps={{ htmlInput: { 'aria-label': 'Select product' } }}
                                sx={fieldSx}
                            >
                                {Object.values(CALC_PRODUCTS).map((p) => (
                                    <MenuItem key={p.key} value={p.key}>{p.label}</MenuItem>
                                ))}
                            </TextField>
                        </Row>
                    )}

                    <Row label={`Size of ${productKey === 'panel' ? 'Panel' : 'Block'}`} mb={4}>
                        <Autocomplete
                            fullWidth
                            disablePortal
                            options={product.sizes}
                            value={size}
                            isOptionEqualToValue={(o, v) => o.value === v.value}
                            onChange={(_, v) => setSize(v)}
                            sx={fieldSx}
                            renderInput={(params) => <TextField {...params} placeholder={`Select ${product.label.toLowerCase()} size`} />}
                        />
                    </Row>

                    <Row label="Wall Area (SFT)">
                        <TextField
                            fullWidth
                            type="number"
                            value={wallArea}
                            onChange={(e) => setWallArea(e.target.value)}
                            placeholder="Enter area in SFT"
                            slotProps={{ htmlInput: { min: 0 } }}
                            sx={fieldSx}
                        />
                    </Row>

                    {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}

                    <Button
                        variant="outlined"
                        onClick={handleCalculate}
                        sx={{
                            p: 1.5,
                            width: '100%',
                            borderRadius: 20,
                            borderColor: 'white',
                            color: 'white',
                            '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.dark, color: 'white' },
                        }}
                    >
                        CALCULATE
                    </Button>
                </Box>
            </Grid>

            {/* Results */}
            <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex' }}>
                <Box sx={panelSx}>
                    <Box
                        sx={{
                            p: { xs: 2, sm: 3 },
                            backgroundColor: 'white',
                            borderRadius: 2,
                            width: '100%',
                            minHeight: { xs: 230, sm: 280 },
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                        }}
                    >
                        {result ? (
                            <>
                                <Typography variant="h6" sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: 'bold', textAlign: 'center' }}>
                                    Total Product Required
                                </Typography>
                                <Stack spacing={2}>
                                    <ResultCard label={`${resultProduct.unit} in Numbers`} value={`${result.count} Pcs`} />
                                    <ResultCard label={`${resultProduct.unit} in CBM`} value={`${result.cbm.toFixed(3)} m³`} />
                                    {result.adhesiveKg !== null && (
                                        <ResultCard label="Block Fix Adhesive" value={`${result.adhesiveKg.toFixed(3)} Kg.`} />
                                    )}
                                </Stack>
                            </>
                        ) : (
                            <Box sx={{ textAlign: 'center', py: 3 }}>
                                <Typography variant="h6" sx={{ color: theme.palette.secondary.text, fontWeight: 'bold', mb: 1 }}>
                                    Calculation Results
                                </Typography>
                                <Typography sx={{ color: 'text.secondary', fontSize: '0.95rem' }}>
                                    {showProductSelect ? 'Choose a product, enter' : 'Enter'} your wall area, select a size, and click calculate to see the required products.
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Grid>
        </Grid>
    );
}
