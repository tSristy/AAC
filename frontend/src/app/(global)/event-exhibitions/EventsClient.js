'use client';

import Typography from '@mui/material/Typography';
import { Box, Container, Grid } from '@mui/material';
import theme from '@/theme/theme';
import { useRouter } from 'next/navigation';
import { formatDisplayDate } from '@/lib/format';

import imgNews1 from '../../../../public/server/News/new1.jpeg';
import imgNews2 from '../../../../public/server/News/new2.jpeg';


export default function EventExhibitionsPage({ items = null }) {
    const router = useRouter();

    const defaultEventList = [
        {
            id: 1,
            title: "World Habitat Day 2026",
            date: "2026",
            location: "Agargaon, Dhaka Bangladesh",
            featured_image: imgNews1.src
        },
        {
            id: 2,
            title: "Great Wall AAC Blocks & Panels at IAB Fair 2026",
            date: "2026",
            location: "IAB Fair Dhaka, Bangladesh",
            featured_image: imgNews2.src
        }
    ]

    // Events from the CMS (admin → News & Events); built-in list if the CMS is unavailable
    const eventList = items
        ? items.map((n) => ({ id: n.id, slug: n.slug, title: n.title, date: n.dateText || formatDisplayDate(n.publishedAt), location: n.location, summary: n.excerpt, featured_image: n.featuredImage }))
        : defaultEventList;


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
                            Event & Exhibitions
                        </Typography>

                        <Grid container spacing={{ xs: 2, md: 4 }} sx={{ justifyContent: 'center', alignItems: 'stretch' }}>
                            {
                                eventList.map((event, index) => (
                                    <Grid size={{ xs: 12, md: 6, lg: 4 }} key={index}>
                                        <Box
                                            role="link"
                                            tabIndex={0}
                                            aria-label={event.title}
                                            onClick={() => router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}
                                            onKeyDown={(e) => e.key === 'Enter' && router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}
                                            sx={{
                                            bgcolor: 'white',
                                            borderRadius: 3,
                                            boxShadow: 1,
                                            p: 2,
                                            height: '100%',
                                            '&:hover': {
                                                cursor: 'pointer',
                                                boxShadow: 6,
                                                transition: 'box-shadow 0.3s ease-in-out',
                                            }
                                        }}>

                                            <Box component="img" src={event.featured_image} alt={event.title} sx={{ width: '100%', height: { xs: '180px', md: '200px' }, objectFit: 'cover', borderRadius: 2 }} />

                                            <Typography sx={{ mt: 2, fontSize: '0.9rem', color: '#666' }}>{event.date} | {event.location}</Typography>
                                            <Typography variant='h6' sx={{ color: theme.palette.primary.text, fontWeight: '600', fontSize: { xs: '1.05rem', md: '1.25rem' } }}>{event.title}</Typography>
                                            {event.summary && (
                                                <Typography
                                                    sx={{
                                                        mt: 1, color: '#555', fontSize: '0.95rem', lineHeight: 1.6, textAlign: 'justify',
                                                        display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                                                    }}
                                                >
                                                    {event.summary}
                                                </Typography>
                                            )}
                                            <Typography sx={{ cursor: 'pointer', fontSize: { xs: '1rem', md: '1.1rem' }, mt: 2, color: theme.palette.primary.main }} onClick={() => router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}>
                                                Read more
                                            </Typography>
                                        </Box>
                                    </Grid>

                                ))}
                        </Grid>

                    </Box>
                </Container>
            </Box>
        </Box>
    );
}