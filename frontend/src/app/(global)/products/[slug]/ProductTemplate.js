'use client';
// Standard page for products added through the admin panel.
// Uses the same layout and feature cards as the hand-designed product pages.
import { useState } from 'react';
import { Box, Grid, Stack, Typography } from '@mui/material';
import theme from '@/theme/theme';
import ProductFAQ from '@/components/ui/ProductFAQ';
import SpecTable from '@/components/ui/SpecTable';

export default function ProductTemplate({ product }) {
    const [featureHover, setFeatureHover] = useState(null);
    const features = product.features || [];

    return (
        <Box sx={{ pt: 10 }}>
            {/* Product description */}
            <Box sx={{ py: 5, px: { xs: 2, sm: 5 } }}>
                <Grid container spacing={{ xs: 4, md: 10 }}>
                    <Grid size={{ xs: 12, sm: 6, md: 5 }}>
                        {product.image && (
                            <Box
                                role="img"
                                aria-label={product.name}
                                sx={{
                                    position: 'relative',
                                    width: '100%',
                                    height: '100%',
                                    minHeight: { xs: 260, sm: 360 },
                                    backgroundImage: `url(${product.image})`,
                                    backgroundSize: 'contain',
                                    backgroundPosition: 'center',
                                    backgroundRepeat: 'no-repeat',
                                }}
                            />
                        )}
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6, md: 7 }}>
                        <Typography variant="h3" sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', fontSize: { xs: '2rem', md: '3rem' } }}>
                            {product.name}
                        </Typography>
                        {product.tagline && (
                            <Typography sx={{ fontSize: { xs: '1.2rem', md: '1.5rem' }, mb: 3, color: theme.palette.primary.text, fontWeight: '450' }}>
                                {product.tagline}
                            </Typography>
                        )}
                        {product.description && (
                            <Typography sx={{ fontSize: '1.1rem', mb: 3, color: theme.palette.primary.text, textAlign: { xs: 'left', md: 'justify' }, whiteSpace: 'pre-line', fontWeight: '400' }}>
                                {product.description}
                            </Typography>
                        )}
                        {product.suitableFor && (
                            <Typography sx={{ fontSize: '1.1rem', mb: 3, color: theme.palette.primary.text, fontWeight: '400' }}>
                                <Box component="span" sx={{ fontWeight: '500' }}>Suitable For:</Box> {product.suitableFor}
                            </Typography>
                        )}
                        {product.sizes && (
                            <Typography sx={{ fontSize: '1.1rem', mb: 3, color: theme.palette.primary.text, fontWeight: '400' }}>
                                <Box component="span" sx={{ fontWeight: '500' }}>Size:</Box> {product.sizes}
                            </Typography>
                        )}
                    </Grid>
                </Grid>
            </Box>

            {/* Features */}
            {features.length > 0 && (
                <Box sx={{ py: 5, px: { xs: 2, sm: 2, md: 10 } }}>
                    <Typography variant="h3" sx={{ mb: 5, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', fontSize: { xs: '2rem', md: '3rem' } }}>
                        Features
                    </Typography>
                    <Grid container spacing={2}>
                        {features.map((feature) => {
                            const isHovered = featureHover === feature.id;
                            const description = feature.description || '';
                            const long = description.length > 120;
                            return (
                                <Grid
                                    size={{ xs: 12, md: 6 }}
                                    key={feature.id}
                                    onMouseEnter={() => setFeatureHover(feature.id)}
                                    onMouseLeave={() => setFeatureHover(null)}
                                    onClick={() => setFeatureHover(isHovered ? null : feature.id)}
                                >
                                    <Stack
                                        direction={{ xs: 'column', md: 'row' }}
                                        spacing={2}
                                        sx={{
                                            mb: 2,
                                            p: 2.5,
                                            borderRadius: 2,
                                            border: `2px solid ${theme.palette.secondary.main}`,
                                            alignItems: 'flex-start',
                                            maxHeight: isHovered ? '400px' : { xs: '220px', md: '130px' },
                                            overflow: 'hidden',
                                            transition: 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.4s ease-in-out',
                                            cursor: long ? 'pointer' : 'default',
                                            '&:hover': { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.08)' },
                                        }}
                                    >
                                        {feature.icon && <Box component="img" src={feature.icon} alt="" sx={{ width: '60px', height: '60px', flexShrink: 0, objectFit: 'contain' }} />}
                                        <Box sx={{ width: '100%' }}>
                                            <Typography variant="h6" sx={{ fontWeight: '500', mb: 1 }}>{feature.title}</Typography>
                                            <Typography sx={{ textAlign: 'justify', fontSize: '1.05rem', color: theme.palette.primary.text, lineHeight: 1.6 }}>
                                                {isHovered || !long ? description : `${description.substring(0, 120)}...`}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box>
            )}

            {/* Technical specifications (admin → Technical Specs) */}
            {(product.specs || []).length > 0 && (
                <Box sx={{ py: 5, px: { xs: 2, sm: 2, md: 10 } }}>
                    <Typography variant="h3" sx={{ mb: 4, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', fontSize: { xs: '2rem', md: '3rem' } }}>
                        Technical Specifications
                    </Typography>
                    <SpecTable rows={product.specs} />
                </Box>
            )}

            <ProductFAQ items={product.faqs || []} label={product.name} slug={product.slug} />
        </Box>
    );
}
