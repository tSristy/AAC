'use client';
// Shared reading layout for blog posts and news/event pages.
// `html` is rich text written in the admin editor (already sanitised by the API).
import Link from 'next/link';
import { Box, Button, Container, Divider, Grid, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import theme from '@/theme/theme';

export const richTextSx = {
    fontFamily: theme.typography.fontFamily,
    color: theme.palette.primary.text,
    fontSize: { xs: '1rem', md: '1.08rem' },
    lineHeight: 1.85,
    wordBreak: 'break-word',
    '& p': { mb: 2 },
    '& h2': { fontSize: { xs: '1.3rem', md: '1.55rem' }, fontWeight: 600, color: theme.palette.secondary.text, mt: 4, mb: 1.5, lineHeight: 1.3 },
    '& h3': { fontSize: { xs: '1.15rem', md: '1.3rem' }, fontWeight: 600, color: theme.palette.secondary.text, mt: 3, mb: 1, lineHeight: 1.3 },
    '& ul, & ol': { pl: 3, my: 2 },
    '& li': { mb: 0.75 },
    '& a': { color: theme.palette.primary.main, textDecoration: 'underline', textUnderlineOffset: '3px' },
    '& img': { maxWidth: '100%', height: 'auto', borderRadius: 2, my: 2, display: 'block' },
    '& blockquote': { borderLeft: `4px solid ${theme.palette.primary.main}`, pl: 2, ml: 0, my: 3, color: '#444', fontStyle: 'italic' },
    '& hr': { border: 0, borderTop: '1px solid #e5e5e5', my: 4 },
    '& table': { width: '100%', borderCollapse: 'collapse', my: 3, fontSize: '0.95rem', display: 'block', overflowX: 'auto' },
    '& th, & td': { border: '1px solid #e5e5e5', p: 1.25, textAlign: 'left' },
    '& th': { bgcolor: theme.palette.secondary.main, fontWeight: 600 },
    '& iframe': { width: '100%', aspectRatio: '16 / 9', height: 'auto', border: 0, borderRadius: 2, my: 2 },
    '& div[data-youtube-video]': { my: 2 },
    '& code': { bgcolor: '#f3f3f3', px: 0.75, borderRadius: 1, fontSize: '0.9em' },
};

export default function ArticleView({ backHref, backLabel, eyebrow, title, meta, image, imageFit = 'cover', html, justify = false, related = [], relatedTitle, relatedHref, children }) {
    return (
        <Box sx={{ bgcolor: 'white', pt: { xs: 10, md: 12 }, pb: 8 }}>
            <Container maxWidth="md">
                <Button component={Link} href={backHref} startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none', mb: 3, px: 0 }}>
                    {backLabel}
                </Button>

                {eyebrow && <Typography sx={{ color: theme.palette.primary.main, fontWeight: 600, mb: 1, textTransform: 'capitalize' }}>{eyebrow}</Typography>}
                <Typography variant="h1" sx={{ fontSize: { xs: '1.9rem', md: '2.6rem' }, fontWeight: 700, color: theme.palette.secondary.text, lineHeight: 1.2, mb: 2 }}>
                    {title}
                </Typography>
                {meta && <Typography sx={{ color: '#666', fontSize: '0.95rem', mb: 4 }}>{meta}</Typography>}

                {image && (
                    <Box sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: theme.palette.secondary.main, mb: 4, height: { xs: 220, md: 400 } }}>
                        <Box component="img" src={image} alt={title} sx={{ width: '100%', height: '100%', objectFit: imageFit, p: imageFit === 'contain' ? 3 : 0, display: 'block' }} />
                    </Box>
                )}

                {html ? <Box component="article" sx={justify ? { ...richTextSx, '& p, & li': { textAlign: 'justify' } } : richTextSx} dangerouslySetInnerHTML={{ __html: html }} /> : null}
                {children}

                {related.length > 0 && (
                    <>
                        <Divider sx={{ my: 6 }} />
                        <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.secondary.text, mb: 3 }}>{relatedTitle}</Typography>
                        <Grid container spacing={2}>
                            {related.map((p) => (
                                <Grid size={{ xs: 12, sm: 4 }} key={p.slug}>
                                    <Box
                                        component={Link}
                                        href={`${relatedHref}/${p.slug}`}
                                        sx={{ display: 'block', p: 2, height: '100%', borderRadius: 2, border: '1px solid', borderColor: 'divider', textDecoration: 'none', color: 'inherit', transition: 'border-color .2s', '&:hover': { borderColor: 'primary.main' } }}
                                    >
                                        {p.eyebrow && <Typography sx={{ fontSize: '0.8rem', color: theme.palette.primary.main, fontWeight: 600, textTransform: 'capitalize' }}>{p.eyebrow}</Typography>}
                                        <Typography sx={{ fontWeight: 600, lineHeight: 1.35 }}>{p.title}</Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </>
                )}

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 6 }}>
                    <Button component={Link} href="/calculator" variant="contained" disableElevation sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                        Try the AAC Calculator
                    </Button>
                    <Button component={Link} href="/contact" variant="outlined" sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                        Talk to our team
                    </Button>
                </Stack>
            </Container>
        </Box>
    );
}
