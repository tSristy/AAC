'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { Box, Container, Grid, Stack, Typography } from '@mui/material';
import theme from '@/theme/theme';
import { BLOG_POSTS } from '@/data/blogs';
import { formatDisplayDate } from '@/lib/format';

export default function BlogClient({ posts: cmsPosts = null }) {
    const allPosts = useMemo(() => (cmsPosts
        ? cmsPosts.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt, category: p.category || 'General', date: p.publishedAt, image: p.coverImage }))
        : BLOG_POSTS), [cmsPosts]);
    const posts = allPosts;

    return (
        <Box sx={{ bgcolor: 'white', color: theme.palette.primary.text, minHeight: '100vh', pt: { xs: 8, md: 10 } }}>
            <Box py={6}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h1"
                        sx={{
                            fontSize: { xs: '2rem', md: '2.8rem' },
                            fontWeight: 700,
                            color: theme.palette.secondary.text,
                            mb: 1.5,
                            textAlign: 'center',
                            letterSpacing: '-0.5px',
                        }}
                    >
                        Blog
                    </Typography>
                    <Typography sx={{ textAlign: 'center', color: 'text.secondary', mb: 5 }}>
                        Guides, tips and news on building with AAC.
                    </Typography>


                    <Grid container spacing={{ xs: 2, md: 4 }} sx={{ alignItems: 'stretch' }}>
                        {posts.length === 0 && (
                            <Grid size={12}><Typography sx={{ textAlign: 'center', color: '#666', py: 6 }}>No posts yet.</Typography></Grid>
                        )}
                        {posts.map((post) => (
                            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={post.slug}>
                                <Box
                                    component={Link}
                                    href={`/blog/${post.slug}`}
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: '100%',
                                        bgcolor: 'white',
                                        borderRadius: 3,
                                        boxShadow: 1,
                                        overflow: 'hidden',
                                        textDecoration: 'none',
                                        color: 'inherit',
                                        transition: 'box-shadow 0.3s ease, transform 0.3s ease',
                                        '&:hover': { boxShadow: 6, transform: 'translateY(-3px)' },
                                    }}
                                >
                                    <Box sx={{ height: 200, bgcolor: theme.palette.secondary.main, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {post.image && (
                                            <Box
                                                component="img"
                                                src={post.image}
                                                alt=""
                                                loading="lazy"
                                                sx={{ width: '100%', height: '100%', objectFit: 'contain', p: 2, display: 'block' }}
                                            />
                                        )}
                                    </Box>
                                    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', flex: 1 }}>
                                        <Typography sx={{ fontSize: '0.85rem', color: theme.palette.primary.main, fontWeight: 600, mb: 0.5 }}>
                                            {post.category}
                                        </Typography>
                                        <Typography variant="h6" component="h2" sx={{ fontWeight: 600, fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.35, mb: 1 }}>
                                            {post.title}
                                        </Typography>
                                        <Typography sx={{ color: 'text.secondary', fontSize: '0.95rem', mb: 2, flex: 1 }}>
                                            {post.excerpt}
                                        </Typography>
                                        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography sx={{ fontSize: '0.85rem', color: '#666' }}>{formatDisplayDate(post.date)}</Typography>
                                            <Typography sx={{ fontSize: '0.95rem', color: theme.palette.primary.main, fontWeight: 500 }}>Read more →</Typography>
                                        </Stack>
                                    </Box>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>
        </Box>
    );
}
