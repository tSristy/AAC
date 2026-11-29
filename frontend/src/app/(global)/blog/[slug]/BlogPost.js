'use client';
import Link from 'next/link';
import { Box, Button, Container, Divider, Grid, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import theme from '@/theme/theme';
import { BLOG_POSTS, formatDate, getPost } from '@/data/blogs';

function Block({ block }) {
    const text = { fontSize: { xs: '1rem', md: '1.08rem' }, lineHeight: 1.85, color: theme.palette.primary.text };
    if (block.type === 'h2') {
        return (
            <Typography variant="h2" sx={{ fontSize: { xs: '1.3rem', md: '1.55rem' }, fontWeight: 600, color: theme.palette.secondary.text, mt: 4, mb: 1.5 }}>
                {block.text}
            </Typography>
        );
    }
    if (block.type === 'ul') {
        return (
            <Box component="ul" sx={{ pl: 3, my: 2 }}>
                {block.items.map((item) => (
                    <Typography component="li" key={item} sx={{ ...text, mb: 0.75 }}>{item}</Typography>
                ))}
            </Box>
        );
    }
    return <Typography sx={{ ...text, mb: 2 }}>{block.text}</Typography>;
}

export default function BlogPost({ slug }) {
    const post = getPost(slug);
    const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3);
    const isPhoto = post.image.includes('/project/');

    return (
        <Box sx={{ bgcolor: 'white', pt: { xs: 10, md: 12 }, pb: 8 }}>
            <Container maxWidth="md">
                <Button component={Link} href="/blog" startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none', mb: 3, px: 0 }}>
                    All posts
                </Button>

                <Typography sx={{ color: theme.palette.primary.main, fontWeight: 600, mb: 1 }}>{post.category}</Typography>
                <Typography
                    variant="h1"
                    sx={{ fontSize: { xs: '1.9rem', md: '2.6rem' }, fontWeight: 700, color: theme.palette.secondary.text, lineHeight: 1.2, mb: 2 }}
                >
                    {post.title}
                </Typography>
                <Typography sx={{ color: '#666', fontSize: '0.95rem', mb: 4 }}>
                    {formatDate(post.date)} · {post.author}
                </Typography>

                <Box sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: theme.palette.secondary.main, mb: 4, height: { xs: 220, md: 380 } }}>
                    <Box component="img" src={post.image} alt={post.title} sx={{ width: '100%', height: '100%', objectFit: isPhoto ? 'cover' : 'contain', p: isPhoto ? 0 : 3 }} />
                </Box>

                <Box component="article">
                    {post.body.map((block, i) => <Block key={i} block={block} />)}
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 5 }}>
                    <Button component={Link} href="/calculator" variant="contained" disableElevation sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                        Try the AAC Calculator
                    </Button>
                    <Button component={Link} href="/contact" variant="outlined" sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                        Talk to our team
                    </Button>
                </Stack>

                {related.length > 0 && (
                    <>
                        <Divider sx={{ my: 6 }} />
                        <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.secondary.text, mb: 3 }}>More from the blog</Typography>
                        <Grid container spacing={2}>
                            {related.map((p) => (
                                <Grid size={{ xs: 12, sm: 4 }} key={p.slug}>
                                    <Box
                                        component={Link}
                                        href={`/blog/${p.slug}`}
                                        sx={{ display: 'block', p: 2, height: '100%', borderRadius: 2, border: '1px solid', borderColor: 'divider', textDecoration: 'none', color: 'inherit', '&:hover': { borderColor: 'primary.main' } }}
                                    >
                                        <Typography sx={{ fontSize: '0.8rem', color: theme.palette.primary.main, fontWeight: 600 }}>{p.category}</Typography>
                                        <Typography sx={{ fontWeight: 600, lineHeight: 1.35 }}>{p.title}</Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </>
                )}
            </Container>
        </Box>
    );
}
