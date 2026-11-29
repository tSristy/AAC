'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Button, Chip, Grid, Skeleton, Stack, Typography } from '@mui/material';
import ArrowOutwardIcon from '@mui/icons-material/CallMade';
import AddIcon from '@mui/icons-material/Add';
import { api } from '@/admin/api';
import { A, cardSx, useAdmin } from '@/admin/components/AdminShell';
import LineChart from '@/admin/components/LineChart';

// Pastel stat cards, as in the reference design
const STAT_CARDS = [
    { key: 'unread', label: 'New Messages', href: '/admin/messages?isRead=false', bg: '#fdf0e6', sub: (s) => `${s.totalMessages} total` },
    { key: 'products', label: 'Products', href: '/admin/products', bg: '#ecf6ea', sub: () => 'live on website' },
    { key: 'blogs', label: 'Blog Posts', href: '/admin/blogs', bg: '#e9f1fd', sub: (s) => `${s.news} news & events` },
    { key: 'reports', label: 'Test Reports', href: '/admin/reports', bg: '#e7f4f1', sub: (s) => `${s.faqs} FAQs` },
    { key: 'openJobs', label: 'Open Jobs', href: '/admin/jobs', bg: '#fbecee', sub: (s) => `${s.clients} clients · ${s.testimonials} testimonials` },
];

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
const timeAgo = (v) => {
    const s = (Date.now() - new Date(v).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

function Card({ title, action, children, sx }) {
    return (
        <Box sx={{ ...cardSx, p: { xs: 2, sm: 2.5 }, height: '100%', ...sx }}>
            <Stack direction="row" sx={{ alignItems: 'center', mb: 2 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '1.05rem', flex: 1 }}>{title}</Typography>
                {action}
            </Stack>
            {children}
        </Box>
    );
}

const viewAll = (href) => (
    <Button component={Link} href={href} size="small" variant="outlined" sx={{ textTransform: 'none', borderRadius: '8px', borderColor: A.border, color: A.primary, fontSize: '0.8rem' }}>
        View All
    </Button>
);

export default function Dashboard() {
    const { admin } = useAdmin();
    const [data, setData] = useState(null);
    const [products, setProducts] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([api.get('/api/admin/dashboard'), api.get('/api/admin/products?pageSize=6')])
            .then(([d, p]) => { setData(d); setProducts(p.items); })
            .catch((e) => setError(e.message));
    }, []);

    const stats = data?.stats;
    const weekTotal = data ? data.messagesByDay.slice(-7).reduce((a, d) => a + d.count, 0) : 0;
    const prevWeek = data ? data.messagesByDay.slice(0, 7).reduce((a, d) => a + d.count, 0) : 0;
    const latest = data ? [...data.recentBlogs.map((b) => ({ ...b, kind: 'Blog', image: b.coverImage, href: '/admin/blogs' })), ...data.recentNews.map((n) => ({ ...n, kind: 'News', image: n.featuredImage, href: '/admin/news' }))]
        .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0, 4) : [];

    return (
        <Box>
            {/* Welcome */}
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', gap: 2, mb: 3 }}>
                <Box>
                    <Typography component="h1" sx={{ fontSize: { xs: '1.45rem', md: '1.75rem' }, fontWeight: 600 }}>
                        {greeting()}, {admin?.name?.split(' ')[0] || 'Admin'}!
                    </Typography>
                    <Typography sx={{ color: A.muted, mt: 0.5 }}>Here&apos;s what&apos;s happening on your website.</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    <Button component={Link} href="/" target="_blank" variant="outlined" endIcon={<ArrowOutwardIcon fontSize="small" />} sx={{ textTransform: 'none', borderRadius: '10px', borderColor: A.border, color: A.text, height: 42, bgcolor: 'white' }}>
                        View website
                    </Button>
                    <Button component={Link} href="/admin/blogs" variant="contained" disableElevation startIcon={<AddIcon />} sx={{ textTransform: 'none', borderRadius: '10px', bgcolor: A.text, height: 42, '&:hover': { bgcolor: '#000' } }}>
                        New blog post
                    </Button>
                </Stack>
            </Stack>

            {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

            {/* Stat cards */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                {STAT_CARDS.map((c) => (
                    <Grid key={c.key} size={{ xs: 6, md: 4, lg: 2.4 }}>
                        <Box component={Link} href={c.href} sx={{ display: 'block', textDecoration: 'none', color: A.text, bgcolor: c.bg, borderRadius: A.radius, p: 2.25, height: '100%', transition: 'transform .2s, box-shadow .2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(0,0,0,0.06)' } }}>
                            <Typography sx={{ fontSize: '0.9rem', color: '#3e4a44' }}>{c.label}</Typography>
                            <Typography sx={{ fontSize: { xs: '1.6rem', md: '1.9rem' }, fontWeight: 600, my: 0.5 }}>
                                {stats ? stats[c.key] : <Skeleton width={40} />}
                            </Typography>
                            <Box sx={{ display: 'inline-block', fontSize: '0.75rem', bgcolor: 'rgba(255,255,255,0.75)', borderRadius: '6px', px: 1, py: 0.25, color: '#4b5751' }}>
                                {stats ? c.sub(stats) : '…'}
                            </Box>
                        </Box>
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={2}>
                {/* Chart */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Card
                        title="Contact Messages"
                        action={
                            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', display: { xs: 'none', sm: 'flex' } }}>
                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: A.accent }} />
                                    <Typography sx={{ fontSize: '0.8rem', color: A.muted }}>Messages per day</Typography>
                                </Stack>
                                <Chip size="small" label="Last 14 days" sx={{ bgcolor: '#f1f4f2', borderRadius: '6px' }} />
                            </Stack>
                        }
                    >
                        <Stack direction="row" spacing={3} sx={{ mb: 1 }}>
                            <Box>
                                <Typography sx={{ fontSize: '1.4rem', fontWeight: 600 }}>{data ? weekTotal : '–'}</Typography>
                                <Typography sx={{ fontSize: '0.8rem', color: A.muted }}>this week</Typography>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: '1.4rem', fontWeight: 600, color: A.muted }}>{data ? prevWeek : '–'}</Typography>
                                <Typography sx={{ fontSize: '0.8rem', color: A.muted }}>previous week</Typography>
                            </Box>
                        </Stack>
                        {data ? <LineChart data={data.messagesByDay} /> : <Skeleton variant="rounded" height={200} />}
                    </Card>
                </Grid>

                {/* Products */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Card title="Products" action={viewAll('/admin/products')}>
                        <Stack spacing={1.5}>
                            {(products || [0, 1, 2]).map((p, i) => (p.id ? (
                                <Stack key={p.id} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                    <Box sx={{ width: 52, height: 52, borderRadius: '10px', overflow: 'hidden', bgcolor: '#f1f4f2', flexShrink: 0 }}>
                                        {(p.menuImage || p.cardImage) && <Box component="img" src={p.menuImage || p.cardImage} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    </Box>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography noWrap sx={{ fontWeight: 500 }}>{p.name}</Typography>
                                        <Typography noWrap sx={{ fontSize: '0.8rem', color: A.muted }}>{p.path || `/products/${p.slug}`}</Typography>
                                    </Box>
                                    <Chip size="small" label={p.isActive ? 'Live' : 'Hidden'} sx={{ borderRadius: '6px', bgcolor: p.isActive ? 'rgba(24,123,61,0.1)' : '#eef1ef', color: p.isActive ? A.primary : A.muted }} />
                                </Stack>
                            ) : <Skeleton key={i} variant="rounded" height={52} />))}
                        </Stack>
                    </Card>
                </Grid>

                {/* Recent messages */}
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Card title="Recent Messages" action={viewAll('/admin/messages')}>
                        {data && data.recentMessages.length === 0 && <Typography sx={{ color: A.muted, py: 3, textAlign: 'center' }}>No messages yet. Messages sent from the Contact page appear here.</Typography>}
                        <Box sx={{ overflowX: 'auto' }}>
                            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 520, '& th': { textAlign: 'left', fontWeight: 500, fontSize: '0.85rem', color: A.muted, pb: 1.25 }, '& td': { py: 1.25, borderTop: `1px solid ${A.border}`, fontSize: '0.9rem', verticalAlign: 'middle' } }}>
                                {data?.recentMessages.length > 0 && (
                                    <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Received</th><th>Status</th></tr></thead>
                                )}
                                <tbody>
                                    {data?.recentMessages.map((m) => (
                                        <tr key={m.id}>
                                            <td><Box component={Link} href={`/admin/messages?open=${m.id}`} sx={{ color: A.text, fontWeight: m.isRead ? 400 : 600, textDecoration: 'none', '&:hover': { color: A.primary } }}>{m.name}</Box></td>
                                            <td><Box component="a" href={`mailto:${m.email}`} sx={{ color: '#1f5fbf', textDecoration: 'none' }}>{m.email}</Box></td>
                                            <td style={{ color: A.muted }}>{m.subject || '—'}</td>
                                            <td style={{ color: A.muted }}>{timeAgo(m.createdAt)}</td>
                                            <td>
                                                <Box component="span" sx={{ fontSize: '0.75rem', px: 1, py: 0.35, borderRadius: '6px', fontWeight: 500, bgcolor: m.isRead ? '#eef1ef' : '#fff4e5', color: m.isRead ? A.muted : '#b26a00' }}>
                                                    ● {m.isRead ? 'Read' : 'New'}
                                                </Box>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Box>
                        </Box>
                    </Card>
                </Grid>

                {/* Latest content */}
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Card title="Latest Content">
                        <Stack spacing={1.5}>
                            {latest.map((item) => (
                                <Stack key={`${item.kind}-${item.id}`} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                    <Box sx={{ width: 52, height: 52, borderRadius: '50%', overflow: 'hidden', bgcolor: '#f1f4f2', flexShrink: 0 }}>
                                        {item.image && <Box component="img" src={item.image} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                    </Box>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography noWrap sx={{ fontWeight: 500, fontSize: '0.92rem' }}>{item.title}</Typography>
                                        <Typography sx={{ fontSize: '0.8rem', color: A.muted }}>{item.kind} · {new Date(item.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
                                    </Box>
                                    <Button component={Link} href={item.href} size="small" variant="outlined" sx={{ textTransform: 'none', borderRadius: '8px', borderColor: A.border, color: '#1f5fbf', minWidth: 0 }}>
                                        View
                                    </Button>
                                </Stack>
                            ))}
                            {!data && [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={52} />)}
                        </Stack>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
