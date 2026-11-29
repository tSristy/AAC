'use client';
import Link from 'next/link';
import { Box, Button, Container, Typography } from '@mui/material';
import theme from '@/theme/theme';
import { getFaqs } from '@/data/faqs';
import FaqAccordion from './FaqAccordion';

// "Frequently Asked Questions" section shown at the bottom of a product page.
// `items`/`label`/`slug` come from the CMS; `productKey` picks the built-in questions as a fallback.
export default function ProductFAQ({ productKey, items = null, label = null, slug = null }) {
    const fallback = getFaqs(productKey);
    const faqs = items ? { label: label || fallback?.label, items } : fallback;
    if (!faqs || !faqs.items?.length) return null;
    const linkKey = items ? slug : productKey;

    return (
        <Box sx={{ py: { xs: 4, md: 6 }, px: { xs: 2, sm: 4 } }}>
            <Container maxWidth="md">
                <Typography
                    variant="h3"
                    sx={{
                        mb: { xs: 3, md: 5 },
                        color: theme.palette.secondary.text,
                        textAlign: 'center',
                        fontWeight: 550,
                        fontSize: { xs: '1.8rem', sm: '2.3rem', md: '3rem' },
                    }}
                >
                    {faqs.label} FAQ
                </Typography>

                <FaqAccordion items={faqs.items} idPrefix={`faq-${linkKey}`} />

                <Box sx={{ textAlign: 'center', mt: 3 }}>
                    <Button
                        component={Link}
                        href={`/faq?product=${linkKey}`}
                        variant="outlined"
                        sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}
                    >
                        See all FAQs
                    </Button>
                </Box>
            </Container>
        </Box>
    );
}
