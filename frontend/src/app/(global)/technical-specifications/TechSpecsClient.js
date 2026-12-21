'use client';
import { useState } from "react";
import { Box, Container, Tabs, Tab, Typography } from "@mui/material";
import theme from '@/theme/theme';
import SpecTable from '@/components/ui/SpecTable';

// Original page design. The product tabs and their rows now come from the admin (Products → Technical specifications).
export default function TechSpecsClient({ items = [] }) {
    const [activeTab, setActiveTab] = useState(0);
    const activeSheet = items[activeTab] || items[0];

    return (
        <Box sx={{ pt: 10 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" sx={{ mb: 1, color: theme.palette.secondary.text, fontWeight: 600, textAlign: 'center' }}>
                    Technical Specifications
                </Typography>
                <Typography variant="h6" sx={{ color: theme.palette.primary.text, textAlign: 'center', mb: 6 }}>
                    Verified performance data for every Great Wall product.
                </Typography>

                {items.length === 0 ? (
                    <Typography sx={{ textAlign: 'center', color: '#666' }}>Technical specifications are not available right now.</Typography>
                ) : (
                    <>
                        {/* Product switcher */}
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
                                    '&:hover': {
                                        backgroundColor: `${theme.palette.primary.main} !important`,
                                    },
                                },
                                '& .MuiTabs-indicator': {
                                    display: 'none',
                                },
                            }}
                        >
                            {items.map((sheet) => (
                                <Tab key={sheet.id} label={sheet.name} />
                            ))}
                        </Tabs>

                        {/* Spec table */}
                        <SpecTable rows={activeSheet.specs} />
                    </>
                )}
            </Container>
        </Box>
    );
}
