'use client';
import theme from '@/theme/theme';
import { useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Container, FormControl, FormHelperText, Grid, InputLabel,
  MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
import DirectionsIcon from '@mui/icons-material/Directions';
import { CONTACT, LOCATIONS } from '@/data/site';

const EMPTY = { name: '', mobile: '', email: '', subject: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAPS = [
  { key: 'headOffice', icon: <LocationOnOutlinedIcon /> },
  { key: 'factory', icon: <FactoryOutlinedIcon /> },
];
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Please enter a valid email address.';
  if (form.mobile.trim() && !/^[+\d][\d\s-]{5,}$/.test(form.mobile.trim())) errors.mobile = 'Please enter a valid mobile number.';
  if (!form.message.trim()) errors.message = 'Please enter a message.';
  return errors;
}

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' }); // idle | sending | success | error

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus({ state: 'sending', message: '' });
    try {
      const res = await fetch(`${API_URL}/api/public/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setStatus({ state: 'error', message: data.error || 'Something went wrong. Please try again.' });
        return;
      }
      setForm(EMPTY);
      setStatus({ state: 'success', message: "Thank you! Your message has been received. We'll get back to you soon." });
    } catch {
      setStatus({ state: 'error', message: 'Could not reach the server. Please check your connection and try again.' });
    }
  };

  const fieldProps = (field) => ({
    value: form[field],
    onChange: update(field),
    error: Boolean(errors[field]),
    helperText: errors[field],
    fullWidth: true,
    size: 'small',
    color: 'success',
    sx: { mt: 1 },
  });

  return (
    <Box sx={{ pt: 10 }}>
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Grid container spacing={10}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box>
              <Typography variant='overline' letterSpacing={4}>Let&apos;s Talk</Typography>
              <Typography sx={{ fontSize: '2.5rem', fontWeight: 600, color: theme.palette.primary.main }}>
                Get Any Question?
              </Typography>

              <Stack direction="row" sx={{ my: 4, justifyContent: 'space-between', gap: 2 }}>
                <Box>
                  <Typography sx={{ fontSize: '1rem' }}>Please reach us at</Typography>
                  <Typography component="a" href={`mailto:${CONTACT.email}`} sx={{ fontWeight: 600, color: 'inherit', textDecoration: 'none', wordBreak: 'break-word' }}>
                    {CONTACT.email}
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ textAlign: "right", fontWeight: 600 }}>Phone</Typography>
                  <Typography component="a" href={`tel:${CONTACT.phoneTel}`} sx={{ display: 'block', textAlign: "right", fontSize: '1rem', color: 'inherit', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                    {CONTACT.phoneDisplay}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" sx={{ my: 4, justifyContent: 'space-between', gap: 2 }}>
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>{LOCATIONS.headOffice.label}</Typography>
                  <Typography sx={{ fontSize: '1rem' }}>{LOCATIONS.headOffice.address}</Typography>
                </Box>
                <Box>
                  <Typography sx={{ textAlign: 'right', fontWeight: 600 }}>{LOCATIONS.factory.label}</Typography>
                  <Typography sx={{ textAlign: 'right', fontSize: '1rem' }}>{LOCATIONS.factory.address}</Typography>
                </Box>
              </Stack>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Box component="form" noValidate autoComplete="on" onSubmit={handleSubmit}>
              <Typography variant='overline' sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}>Please provide your details</Typography>

              <TextField label="Name *" name="name" autoComplete="name" {...fieldProps('name')} />
              <TextField label="Mobile" name="mobile" type="tel" autoComplete="tel" {...fieldProps('mobile')} />
              <TextField label="Email *" name="email" type="email" autoComplete="email" {...fieldProps('email')} />

              {/* Honeypot — hidden from people, catches spam bots */}
              <Box aria-hidden="true" sx={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} /></label>
              </Box>

              <FormControl fullWidth color='success' size='small' sx={{ mt: 1 }}>
                <InputLabel id="subject-label">Subject</InputLabel>
                <Select labelId="subject-label" value={form.subject} label="Subject" onChange={update('subject')}>
                  <MenuItem value="Product Inquiry">Product Inquiry</MenuItem>
                  <MenuItem value="Technical Support">Technical Support</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
                {errors.subject && <FormHelperText error>{errors.subject}</FormHelperText>}
              </FormControl>

              <TextField label="Message *" name="message" multiline rows={4} {...fieldProps('message')} size="medium" />

              {status.state === 'success' && <Alert severity="success" sx={{ mt: 3 }}>{status.message}</Alert>}
              {status.state === 'error' && <Alert severity="error" sx={{ mt: 3 }}>{status.message}</Alert>}

              <Box sx={{ mt: 4 }}>
                <Button
                  type="submit"
                  variant='outlined'
                  disabled={status.state === 'sending'}
                  startIcon={status.state === 'sending' ? <CircularProgress size={16} color="inherit" /> : null}
                  sx={{ borderRadius: 20, px: 4, borderColor: theme.palette.primary.main, color: theme.palette.primary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}
                >
                  {status.state === 'sending' ? 'Sending…' : 'Send'}
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Locations: Head Office and Factory maps side by side */}
      <Box sx={{ bgcolor: theme.palette.secondary.main, py: { xs: 5, md: 7 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 3, md: 4 }}>
            {MAPS.map(({ key, icon }) => {
              const loc = LOCATIONS[key];
              return (
                <Grid size={{ xs: 12, md: 6 }} key={key}>
                  <Box sx={{ bgcolor: 'white', borderRadius: 3, overflow: 'hidden', boxShadow: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', p: 2.5, minHeight: { md: 112 } }}>
                      <Box sx={{ color: 'white', bgcolor: theme.palette.primary.main, borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {icon}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', color: theme.palette.primary.text }}>{loc.label}</Typography>
                        <Typography sx={{ fontSize: '0.95rem', color: '#555' }}>{loc.address}</Typography>
                      </Box>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<DirectionsIcon />}
                        href={loc.directions}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ textTransform: 'none', borderRadius: 20, flexShrink: 0, display: { xs: 'none', sm: 'inline-flex' } }}
                      >
                        Directions
                      </Button>
                    </Stack>
                    <Box sx={{ position: 'relative', flex: 1, minHeight: { xs: 280, md: 360 } }}>
                      <iframe
                        title={`Map – ${loc.label}`}
                        src={loc.mapEmbed}
                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, display: 'block' }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </Box>
                    <Button
                      fullWidth
                      startIcon={<DirectionsIcon />}
                      href={loc.directions}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ display: { xs: 'flex', sm: 'none' }, textTransform: 'none', py: 1.5, borderRadius: 0 }}
                    >
                      Get directions
                    </Button>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};
