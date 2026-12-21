'use client';

import { useMemo, useState } from 'react';
import { Box, Button, Container, Grid, Stack, Tab, Tabs, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import theme from '@/theme/theme';

const HAIRLINE = '#e5e3e0';

// Same pill-style tabs as the Technical Reports page
const tabsSx = {
    mb: 4,
    minHeight: 'unset',
    '& .MuiTabs-flexContainer': { gap: 1, justifyContent: 'center' },
    '& .MuiTab-root': {
        fontSize: '1.05rem',
        textTransform: 'none',
        fontWeight: 500,
        color: theme.palette.secondary.light,
        minWidth: 'auto',
        minHeight: 'unset',
        px: 2.5,
        py: 1,
        borderRadius: 8,
        transition: 'all 0.2s ease',
        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)', color: theme.palette.secondary.text },
    },
    '& .MuiTab-root.Mui-selected': { color: 'white', backgroundColor: theme.palette.primary.main },
    '& .MuiTabs-indicator': { display: 'none' },
};

export default function CatalogueClient({ items }) {
    // One tab per product, plus "All"
    const products = useMemo(
        () => [...new Set(items.map((c) => c.productName).filter(Boolean))],
        [items]
    );
    const tabs = ['All', ...products];
    const [activeTab, setActiveTab] = useState(0);
    const activeName = tabs[activeTab] || 'All';
    const shown = activeName === 'All' ? items : items.filter((c) => c.productName === activeName);

    return (
        <Box sx={{ py: 10 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" sx={{ mb: 2, fontSize: { xs: '2rem', md: '2.8rem' }, color: theme.palette.secondary.text, fontWeight: 600, textAlign: 'center' }}>
                    Product Catalogues
                </Typography>
                <Typography sx={{ mb: 5, textAlign: 'center', color: theme.palette.secondary.light }}>
                    View or download our product catalogues.
                </Typography>

                {items.length > 0 && (
                    <Tabs
                        value={Math.min(activeTab, tabs.length - 1)}
                        onChange={(_, v) => setActiveTab(v)}
                        variant="scrollable"
                        scrollButtons="auto"
                        allowScrollButtonsMobile
                        sx={tabsSx}
                    >
                        {tabs.map((t) => <Tab key={t} label={t} />)}
                    </Tabs>
                )}

                {shown.length === 0 ? (
                    <Typography sx={{ textAlign: 'center', color: '#666', mt: 4 }}>No catalogues are available yet.</Typography>
                ) : (
                    <Grid container spacing={4}>
                        {shown.map((c) => (
                            <Grid key={c.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', border: `1px solid ${HAIRLINE}`, borderRadius: 3, overflow: 'hidden', bgcolor: 'white' }}>
                                    <Box sx={{ aspectRatio: '3 / 4', bgcolor: '#f3f4f3', overflow: 'hidden' }}>
                                        {c.cover ? (
                                            <Box component="img" src={c.cover} alt={c.title} loading="lazy" sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.disabled' }}>
                                                <MenuBookOutlinedIcon sx={{ fontSize: 64 }} />
                                            </Box>
                                        )}
                                    </Box>

                                    <Stack spacing={1} sx={{ p: 3, flex: 1 }}>
                                        {c.productName && (
                                            <Box sx={{ alignSelf: 'flex-start', px: 1, py: 0.25, borderRadius: '6px', bgcolor: theme.palette.primary.main, color: 'white', fontSize: '0.72rem', fontWeight: 600, letterSpacing: 0.5 }}>
                                                {c.productName}
                                            </Box>
                                        )}
                                        <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', color: theme.palette.secondary.text }}>{c.title}</Typography>
                                        {c.description && (
                                            <Typography sx={{ color: theme.palette.secondary.light, fontSize: '0.95rem', whiteSpace: 'pre-line' }}>{c.description}</Typography>
                                        )}

                                        <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 2 }}>
                                            <Button
                                                component="a"
                                                href={c.file}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                variant="outlined"
                                                startIcon={<VisibilityOutlinedIcon />}
                                                sx={{ borderRadius: 20, textTransform: 'none', borderColor: theme.palette.primary.main, color: theme.palette.primary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}
                                            >
                                                View
                                            </Button>
                                            <Button
                                                component="a"
                                                href={c.file}
                                                download
                                                variant="contained"
                                                disableElevation
                                                startIcon={<DownloadIcon />}
                                                sx={{ borderRadius: 20, textTransform: 'none', bgcolor: theme.palette.primary.main, '&:hover': { bgcolor: '#12632f' } }}
                                            >
                                                Download
                                            </Button>
                                        </Stack>
                                    </Stack>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>
        </Box>
    );
}
