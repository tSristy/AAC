'use client';
// Rendered by ./page.js with FAQ groups from the CMS (falls back to built-in questions).

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Box, Container, Tab, Tabs, Typography } from '@mui/material';
import theme from '@/theme/theme';
import { FAQ_PRODUCTS } from '@/data/faqs';
import FaqAccordion from '@/components/ui/FaqAccordion';

const tabsSx = {
    mb: 4,
    minHeight: 'unset',
    '& .MuiTabs-flexContainer': { gap: 1 },
    '& .MuiTab-root': {
        fontSize: '1.05rem',
        textTransform: 'none',
        fontWeight: 500,
        color: theme.palette.secondary.light,
        minWidth: 'auto',
        minHeight: 'unset',
        px: 2.5,
        py: 1,
        flex: { xs: '0 0 auto', md: '1 1 0' }, // equal-width tabs across the full width (scrolls on phones)
        maxWidth: 'none',
        whiteSpace: 'nowrap',
        borderRadius: 8,
        transition: 'all 0.2s ease',
        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)', color: theme.palette.secondary.text },
    },
    '& .MuiTab-root.Mui-selected': { color: 'white', backgroundColor: theme.palette.primary.main },
    '& .MuiTabs-indicator': { display: 'none' },
};

function FaqContent({ groups }) {
    const searchParams = useSearchParams();
    const initial = Math.max(0, groups.findIndex((p) => p.key === searchParams.get('product')));
    const [activeTab, setActiveTab] = useState(initial);
    const active = groups[activeTab] || groups[0];
    if (!active) return null;

    return (
        <>
            <Tabs
                value={activeTab}
                onChange={(_, v) => setActiveTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                aria-label="FAQ by product"
                sx={tabsSx}
            >
                {groups.map((p) => <Tab key={p.key} label={p.label} />)}
            </Tabs>

            {/* key resets which question is open when switching tabs */}
            <FaqAccordion key={active.key} items={active.items} idPrefix={`faq-${active.key}`} />
        </>
    );
}

export default function FaqClient({ groups = null }) {
    const faqGroups = groups?.length ? groups : FAQ_PRODUCTS;
    return (
        <Box sx={{ bgcolor: 'white', color: theme.palette.primary.text, minHeight: '100vh', pt: { xs: 8, md: 10 } }}>
            <Box py={6}>
                <Container maxWidth="md">
                    <Box px={{ sm: 2, md: 4 }}>
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: '2rem', md: '2.8rem' },
                                fontWeight: 700,
                                color: theme.palette.secondary.text,
                                mb: 2,
                                textAlign: 'center',
                                letterSpacing: '-0.5px',
                            }}
                        >
                            Frequently Asked Questions
                        </Typography>
                        <Typography sx={{ textAlign: 'center', color: 'text.secondary', mb: 5 }}>
                            Choose a product to see the questions we hear most often.
                        </Typography>

                        <Suspense fallback={null}>
                            <FaqContent groups={faqGroups} />
                        </Suspense>
                    </Box>
                </Container>
            </Box>
        </Box>
    );
}
