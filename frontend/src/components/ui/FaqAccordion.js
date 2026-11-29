'use client';
import { useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import theme from '@/theme/theme';

// One-open-at-a-time accordion list of { question, answer } items.
export default function FaqAccordion({ items, idPrefix = 'faq', openFirst = true }) {
    const [expanded, setExpanded] = useState(openFirst ? 0 : false);

    return items.map((item, index) => (
        <Accordion
            key={item.question}
            expanded={expanded === index}
            onChange={(_, isOpen) => setExpanded(isOpen ? index : false)}
            sx={{
                mb: 2,
                boxShadow: 'none',
                '&:before': { display: 'none' },
                border: '1px solid rgba(0, 0, 0, 0.08)',
                borderRadius: '8px !important',
                overflow: 'hidden',
            }}
        >
            <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: theme.palette.primary.main }} />}
                aria-controls={`${idPrefix}-${index}-content`}
                id={`${idPrefix}-${index}-header`}
            >
                <Typography component="span" sx={{ fontSize: { xs: '1.02rem', md: '1.15rem' }, fontWeight: 550, color: theme.palette.primary.text }}>
                    {item.question}
                </Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Typography sx={{ fontSize: '0.98rem', color: theme.palette.primary.text, lineHeight: 1.8 }}>
                    {item.answer}
                </Typography>
            </AccordionDetails>
        </Accordion>
    ));
}
