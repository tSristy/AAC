'use client';

import Typography from '@mui/material/Typography';
import { Box, Container, Divider, Grid, Stack } from '@mui/material';
import theme from '@/theme/theme';
import { avatarFor } from '@/lib/format';


export default function TestimonialPage({ items = [] }) {
    return (
        <Box sx={{ bgcolor: 'white', color: theme.palette.primary.text, minHeight: '100vh', pt: { xs: 8, md: 10 } }}>
            <Box py={6}>
                <Container maxWidth="lg">
                    <Box px={{ sm: 2, md: 4 }}>
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: '2rem', md: '2.8rem' },
                                fontWeight: 700,
                                color: theme.palette.secondary.text,
                                mb: 6,
                                textAlign: 'center',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Testimonials
                        </Typography>

                        {items.length === 0 ? (
                            <Typography sx={{ textAlign: 'center', color: '#666' }}>Testimonials will appear here soon.</Typography>
                        ) : (
                            <Grid container spacing={{ xs: 2, md: 4 }} sx={{ justifyContent: 'center', alignItems: 'stretch' }}>
                                {items.map((t) => (
                                    <Grid size={{ xs: 12, md: 6, lg: 4 }} key={t.id}>
                                        <Box sx={{ boxShadow: 1, borderRadius: 3, p: { xs: 2, md: 3 }, height: '100%', display: 'flex', flexDirection: 'column', transition: 'box-shadow 0.3s ease-in-out', '&:hover': { boxShadow: 6 } }}>
                                            <Typography sx={{ mt: 2, fontSize: { xs: '1rem', md: '1.1rem' }, color: theme.palette.primary.text, flex: 1 }}>
                                                {`“${t.message}”`}
                                            </Typography>
                                            <Divider sx={{ my: 2 }} />
                                            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                                                <img src={t.photo || avatarFor(t.name)} alt={t.name} style={{ width: '50px', height: '50px', borderRadius: '50%', flexShrink: 0, objectFit: 'cover' }} />
                                                <Box>
                                                    <Typography variant='h6' sx={{ color: theme.palette.primary.text, textAlign: 'left', fontSize: { xs: '1rem', md: '1.25rem' } }}>{t.name}</Typography>
                                                    <Typography sx={{ fontSize: '0.9rem', color: '#666' }}>{t.position}</Typography>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Box>
                </Container>
            </Box>
        </Box>
    );
}