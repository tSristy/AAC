'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Box, Button, Container, Divider, Grid, Stack, TextField, Typography } from '@mui/material';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

import theme from '@/theme/theme';
import { CONTACT, LOCATIONS, SOCIAL } from '@/data/site';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const MUTED = 'rgba(255,255,255,0.72)';
const HEADING_SX = { fontSize: '1rem', fontWeight: 600, color: 'white', pb: 1.5, mb: 2, borderBottom: '1px solid rgba(255,255,255,0.12)' };
const LINK_SX = { display: 'block', color: MUTED, textDecoration: 'none', fontSize: '0.95rem', py: 0.6, '&:hover': { color: 'white' } };
const SOCIAL_BTN_SX = {
    color: 'white', borderColor: 'rgba(255, 255, 255, 0.18)', borderRadius: '10px', textTransform: 'none', px: 2, py: 1,
    '&:hover': { borderColor: 'rgba(255,255,255,0.4)', bgcolor: 'rgba(255,255,255,0.06)' },
};

const Footer = () => {
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);
    const [note, setNote] = useState({ error: false, text: '' });
    const footerBg = theme.palette.footer.main;

    // Same path as the contact form: the message is saved to the admin Messages inbox.
    const subscribe = async (e) => {
        e.preventDefault();
        const address = email.trim();
        if (!EMAIL_RE.test(address)) {
            setNote({ error: true, text: 'Please enter a valid email address.' });
            return;
        }
        setSending(true);
        setNote({ error: false, text: '' });
        try {
            const res = await fetch(`${API_URL}/api/public/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: address.split('@')[0],
                    email: address,
                    subject: 'Other',
                    message: 'Please add me to the product catalogue and project updates list.',
                }),
            });
            if (!res.ok) throw new Error('send failed');
            setEmail('');
            setNote({ error: false, text: 'Thank you! You are subscribed to our updates.' });
        } catch {
            setNote({ error: true, text: 'Could not subscribe. Please try again.' });
        } finally {
            setSending(false);
        }
    };

    return (
        <Box component="footer" sx={{ mt: { xs: 2, md: 3 }, bgcolor: footerBg, color: 'white' }}>
            {/* Call-to-action band */}
            <Box sx={{ bgcolor: '#13231B', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 3, md: 10 } }}>
                    <Stack direction={{ xs: 'column', md: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 3 }}>
                        <Box>
                            <Typography component="h6" sx={{ fontSize: { xs: '1.4rem', md: '1.8rem' }, fontWeight: 600, color: 'white' }}>
                                Planning a project with AAC blocks or panels?
                            </Typography>
                            <Typography sx={{ mt: 1, color: MUTED }}>
                                Speak with our technical team for load specifications, pricing, and delivery schedules.
                            </Typography>
                        </Box>
                        <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                            <Button
                                component={Link}
                                href="/contact"
                                variant="contained"
                                disableElevation
                                endIcon={<ArrowOutwardIcon />}
                                sx={{ bgcolor: theme.palette.primary.main, borderRadius: '10px', textTransform: 'none', px: 2.5, py: 1.2, '&:hover': { bgcolor: '#12632f' } }}
                            >
                                Request a Quote
                            </Button>
                            <Button
                                component="a"
                                href={`tel:${CONTACT.phoneTel}`}
                                variant="outlined"
                                startIcon={<CallOutlinedIcon />}
                                sx={{ ...SOCIAL_BTN_SX, px: 2.5, py: 1.2 }}
                            >
                                Talk to Sales
                            </Button>
                        </Stack>
                    </Stack>
                </Container>
            </Box>

            {/* Main columns */}
            <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 }, px: { xs: 3, md: 10 } }}>
                <Grid container spacing={5}>
                    {/* Brand, newsletter, social */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Box component="img" src="/logo_white.png" alt="Great Wall AAC" sx={{ height: 44, width: 'auto', display: 'block' }} />
                        <Typography sx={{ mt: 2.5, color: MUTED, lineHeight: 1.7, maxWidth: 380 }}>
                            Lightweight, fire-resistant autoclaved aerated concrete blocks and wall panels engineered for modern commercial and residential construction.
                        </Typography>

                        <Box component="form" noValidate onSubmit={subscribe} sx={{ mt: 4 }}>
                            <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, mb: 1 }}>Product catalogs &amp; project updates</Typography>
                            <Stack direction="row" spacing={1} sx={{ maxWidth: 420 }}>
                                <TextField
                                    type="email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChange={(e) => { setEmail(e.target.value); setNote({ error: false, text: '' }); }}
                                    error={note.error}
                                    helperText={note.text || ' '}
                                    size="small"
                                    fullWidth
                                    slotProps={{ htmlInput: { 'aria-label': 'Email address' } }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': { color: 'white', bgcolor: 'rgba(0,0,0,0.25)', borderRadius: '10px', '& fieldset': { borderColor: 'rgba(255,255,255,0.14)' }, '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.3)' } },
                                        '& .MuiFormHelperText-root': { mt: 0.5, ml: 0.5, minHeight: 0 },
                                    }}
                                />
                                <Button type="submit" variant="contained" disableElevation disabled={sending} startIcon={<SendOutlinedIcon />} sx={{ bgcolor: theme.palette.primary.main, borderRadius: '10px', textTransform: 'none', px: 2.5, whiteSpace: 'nowrap', height: 40, alignSelf: 'flex-start', '&:hover': { bgcolor: '#12632f' } }}>
                                    Send
                                </Button>
                            </Stack>
                        </Box>

                        <Typography sx={{ mt: 3.5, mb: 1.5, fontSize: '0.9rem', color: MUTED }}>Connect with us</Typography>
                        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                            <Button component="a" href="https://www.facebook.com/p/Great-Wall-AAC-Blocks-61584350425400/" target="_blank" rel="noopener noreferrer" startIcon={<FacebookIcon />} sx={SOCIAL_BTN_SX}>Facebook</Button>
                            <Button component="a" href="https://www.instagram.com/aac.4xwall/?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw%3D%3D" target="_blank" rel="noopener noreferrer" startIcon={<InstagramIcon />} sx={SOCIAL_BTN_SX}>Instagram</Button>
                            <Button component="a" href={SOCIAL.youtube} target="_blank" rel="noopener noreferrer" startIcon={<YouTubeIcon />} sx={SOCIAL_BTN_SX}>YouTube</Button>
                            <Button component="a" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" startIcon={<WhatsAppIcon />} sx={SOCIAL_BTN_SX}>WhatsApp</Button>
                        </Stack>
                    </Grid>

                    {/* Company */}
                    <Grid size={{ xs: 6, md: 2 }}>
                        <Typography sx={HEADING_SX}>Company</Typography>
                        <Box component={Link} href="/about" sx={LINK_SX}>About</Box>
                        <Box component={Link} href="/project" sx={LINK_SX}>Project</Box>
                        <Box component={Link} href="/career" sx={LINK_SX}>Career</Box>
                        <Box component={Link} href="/catalogue" sx={LINK_SX}>Catalogue</Box>
                    </Grid>

                    {/* Quick links */}
                    <Grid size={{ xs: 6, md: 2 }}>
                        <Typography sx={HEADING_SX}>Quick Links</Typography>
                        <Box component={Link} href="/testimonials" sx={LINK_SX}>Testimonials</Box>
                        <Box component={Link} href="/event-exhibitions" sx={LINK_SX}>Event &amp; Exhibitions</Box>
                        <Box component={Link} href="/privacy-policy" sx={LINK_SX}>Privacy Policy</Box>
                        <Box component={Link} href="/terms-conditions" sx={LINK_SX}>Terms &amp; Conditions</Box>
                    </Grid>

                    {/* Talk to us */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Typography sx={HEADING_SX}>Talk to Us</Typography>
                        <Stack direction="row" spacing={3} sx={{ mb: 2.5 }}>
                            <Box component={Link} href="/faq" sx={LINK_SX}>FAQ</Box>
                            <Box component={Link} href="/blog" sx={LINK_SX}>Blog</Box>
                            <Box component={Link} href="/contact" sx={LINK_SX}>Contact</Box>
                        </Stack>

                        <Stack spacing={2}>
                            <Box component="a" href={`mailto:${CONTACT.email}`} sx={{ ...LINK_SX, display: 'flex', alignItems: 'center', gap: 1.25, py: 0 }}>
                                <MailOutlinedIcon fontSize="small" />
                                {CONTACT.email}
                            </Box>
                            <Box component="a" href={`tel:${CONTACT.phoneTel}`} sx={{ ...LINK_SX, display: 'flex', alignItems: 'center', gap: 1.25, py: 0 }}>
                                <CallOutlinedIcon fontSize="small" />
                                {CONTACT.phoneDisplay}
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, color: MUTED, fontSize: '0.95rem', lineHeight: 1.6 }}>
                                <PlaceOutlinedIcon fontSize="small" sx={{ mt: 0.3 }} />
                                <Box>
                                    <Typography sx={{ color: 'white', fontSize: '0.95rem', fontWeight: 500 }}>{LOCATIONS.headOffice.label}</Typography>
                                    <Typography sx={{ fontSize: '0.95rem', color: MUTED }}>{LOCATIONS.headOffice.address}</Typography>
                                </Box>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, color: MUTED, fontSize: '0.95rem', lineHeight: 1.6 }}>
                                <PlaceOutlinedIcon fontSize="small" sx={{ mt: 0.3 }} />
                                <Box>
                                    <Typography sx={{ color: 'white', fontSize: '0.95rem', fontWeight: 500 }}>{LOCATIONS.factory.label}</Typography>
                                    <Typography sx={{ fontSize: '0.95rem', color: MUTED }}>{LOCATIONS.factory.address}</Typography>
                                </Box>
                            </Box>
                        </Stack>
                    </Grid>
                </Grid>
            </Container>

            {/* Bottom bar */}
            <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <Container maxWidth="xl" sx={{ py: 2.25 }}>
                    <Stack direction={{ xs: 'column', md: 'row' }} sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1.5 }}>
                        <Typography sx={{ fontSize: '0.9rem', color: MUTED }}>
                            © {new Date().getFullYear()} AAC Blocks &amp; Panels. All rights reserved.
                        </Typography>
                        <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
                            <Box component={Link} href="/privacy-policy" sx={{ ...LINK_SX, py: 0, fontSize: '0.9rem' }}>Privacy Policy</Box>
                            <Box component={Link} href="/terms-conditions" sx={{ ...LINK_SX, py: 0, fontSize: '0.9rem' }}>Terms &amp; Conditions</Box>
                            <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} sx={{ color: 'white', textTransform: 'none', fontSize: '0.9rem', minWidth: 0, p: 0, '&:hover': { bgcolor: 'transparent', color: MUTED } }}>
                                Back to top
                            </Button>
                        </Stack>
                    </Stack>
                </Container>
            </Box>
        </Box>
    );
};

export default Footer;
