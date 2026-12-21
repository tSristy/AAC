'use client';
import { useMemo, useState } from "react";
import { Box, Container, Tabs, Tab, Typography, Grid, Stack } from "@mui/material";
import theme from '@/theme/theme';
import { formatDisplayDate } from '@/lib/format';

// Categories shown as tabs, in this order (matches the admin "Category" choices)
const CATEGORIES = [
    { key: 'government', label: 'Government' },
    { key: 'industrial', label: 'Industrial' },
    { key: 'developer', label: 'Developer' },
    { key: 'personal', label: 'Personal' },
];

export default function ProjectsClient({ items = [] }) {
    // Projects from the CMS (admin → Projects), grouped by category
    const sheets = useMemo(
        () => CATEGORIES.map((c) => ({ ...c, rows: items.filter((p) => p.category === c.key) })),
        [items]
    );
    // Open the first category that has projects
    const firstWithRows = Math.max(0, sheets.findIndex((s) => s.rows.length > 0));
    const [activeTab, setActiveTab] = useState(firstWithRows);
    const activeSheet = sheets[activeTab] || sheets[0];

    return (
        <Box sx={{ py: 10 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" sx={{ mb: 5, fontSize: { xs: '2rem', md: '2.8rem' }, color: theme.palette.secondary.text, fontWeight: 600, textAlign: 'center' }}>
                    Projects
                </Typography>

                {/* Category switcher */}
                <Tabs
                    value={activeTab}
                    onChange={(_, newValue) => setActiveTab(newValue)}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    sx={{
                        mb: 4,
                        minHeight: 'unset',
                        '& .MuiTabs-flexContainer': { gap: 1 },
                        '& .MuiTab-root': {
                            fontSize: '1.1rem',
                            textTransform: 'none',
                            fontWeight: 500,
                            color: theme.palette.secondary.light,
                            minWidth: 'auto',
                            minHeight: 'unset',
                            px: 2.5,
                            py: 1,
                            flex: { xs: '0 0 auto', md: '1 1 0' },
                            maxWidth: 'none',
                            whiteSpace: 'nowrap',
                            borderRadius: 8,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                color: theme.palette.secondary.text,
                            },
                        },
                        '& .Mui-selected': {
                            backgroundColor: `${theme.palette.primary.main} !important`,
                            color: '#ffffff !important',
                            fontWeight: 500,
                            '&:hover': { backgroundColor: `${theme.palette.primary.main} !important` },
                        },
                        '& .MuiTabs-indicator': { display: 'none' },
                    }}
                >
                    {sheets.map((sheet) => (
                        <Tab key={sheet.key} label={sheet.label} />
                    ))}
                </Tabs>

                {/* Projects */}
                <Grid container spacing={4}>
                    {activeSheet.rows.map((row) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={row.id}>
                            <Stack direction="column" spacing={2}>
                                <Box
                                    component="img"
                                    src={row.image}
                                    alt={row.title}
                                    loading="lazy"
                                    sx={{ height: '350px', width: '100%', objectFit: 'cover', display: 'block', borderRadius: 2 }}
                                />
                                <Box>
                                    <Typography sx={{ fontSize: { xs: '1rem', md: '1.2rem' }, fontWeight: 500, textAlign: { xs: 'left', lg: 'center' } }} color={theme.palette.primary.text}>
                                        {row.title}
                                    </Typography>
                                    {row.location && (
                                        <Typography sx={{ color: theme.palette.text.secondary, fontSize: { xs: '0.9rem', md: '1rem' }, textAlign: { xs: 'left', lg: 'center' } }}>
                                            {row.location}
                                        </Typography>
                                    )}
                                    {row.clients && (
                                        <Typography sx={{ color: theme.palette.text.secondary, fontSize: { xs: '0.9rem', md: '1rem' }, textAlign: { xs: 'left', lg: 'center' } }}>
                                            Client: {row.clients}
                                        </Typography>
                                    )}
                                    {row.projectDate && (
                                        <Typography sx={{ color: theme.palette.text.secondary, fontSize: { xs: '0.85rem', md: '0.95rem' }, textAlign: { xs: 'left', lg: 'center' } }}>
                                            {formatDisplayDate(row.projectDate)}
                                        </Typography>
                                    )}
                                </Box>
                            </Stack>
                        </Grid>
                    ))}
                </Grid>

                {activeSheet.rows.length === 0 && (
                    <Typography sx={{ textAlign: 'center', color: '#666', mt: 4 }}>No projects in this category yet.</Typography>
                )}
            </Container>
        </Box>
    );
}
