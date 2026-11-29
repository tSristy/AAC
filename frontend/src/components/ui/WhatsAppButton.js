'use client';

import { Box, Fab, Tooltip } from '@mui/material';
import { keyframes } from '@mui/system';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { CONTACT } from '@/data/site';

// The button sits still, then every 30 seconds it shakes and sends out a
// ripple ring to catch the visitor's eye. The animation lasts ~1.5s of each
// 30s cycle, so it's noticeable without being distracting.
const ANIMATION_INTERVAL = '30s';

const attention = keyframes`
  0%    { transform: scale(1) rotate(0deg); }
  1%    { transform: scale(1.15) rotate(-14deg); }
  2%    { transform: scale(1.15) rotate(14deg); }
  3%    { transform: scale(1.15) rotate(-10deg); }
  4%    { transform: scale(1.15) rotate(10deg); }
  5%    { transform: scale(1) rotate(0deg); }
  100%  { transform: scale(1) rotate(0deg); }
`;

const ripple = keyframes`
  0%    { transform: scale(1);   opacity: 0.6; }
  5%    { transform: scale(1.9); opacity: 0; }
  100%  { transform: scale(1.9); opacity: 0; }
`;

export default function WhatsAppButton() {
    const message = encodeURIComponent("Hello! I'd like to inquire about your services.");
    const whatsappUrl = `https://wa.me/${CONTACT.whatsapp}?text=${message}`;

    return (
        <Box
            sx={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: 1300,
                // Ripple ring behind the button
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    backgroundColor: '#25D366',
                    animation: `${ripple} ${ANIMATION_INTERVAL} ease-out 3s infinite`,
                    pointerEvents: 'none',
                },
                '@media (prefers-reduced-motion: reduce)': {
                    '&::before, & .MuiFab-root': { animation: 'none' },
                },
            }}
        >
            <Tooltip title="Chat with us" placement="left" arrow>
                <Fab
                    color="success"
                    aria-label="WhatsApp chat"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                        backgroundColor: '#25D366',
                        // First shake 3s after load, then every 30s
                        animation: `${attention} ${ANIMATION_INTERVAL} ease-in-out 3s infinite`,
                        '&:hover': {
                            backgroundColor: '#20ba5a',
                            animationPlayState: 'paused',
                        },
                    }}
                >
                    <WhatsAppIcon sx={{ fontSize: '2rem', color: '#fff' }} />
                </Fab>
            </Tooltip>
        </Box>
    );
}
