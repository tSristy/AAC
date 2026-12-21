'use client';
// Open positions on the Career page (managed in Admin → Careers).
import { useState } from 'react';
import { Box, Button, Chip, Collapse, Container, Stack, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import theme from '@/theme/theme';
import { formatDisplayDate } from '@/lib/format';
import { richTextSx } from './ArticleView';

function Meta({ icon, children }) {
    if (!children) return null;
    return (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: '#555', fontSize: '0.9rem' }}>
            {icon}
            <span>{children}</span>
        </Stack>
    );
}

function JobCard({ job, onApply }) {
    const [open, setOpen] = useState(false);
    const closed = !job.acceptingApplications;

    return (
        <Box sx={{ bgcolor: 'white', borderRadius: 3, border: `2px solid ${theme.palette.secondary.main}`, transition: 'box-shadow .3s', '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.08)' } }}>
            <Box
                role="button"
                tabIndex={0}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(!open))}
                sx={{ p: { xs: 2, md: 3 }, cursor: 'pointer', display: 'flex', gap: 2, alignItems: 'flex-start' }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1, mb: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: theme.palette.primary.text, fontSize: { xs: '1.1rem', md: '1.3rem' } }}>
                            {job.title}
                        </Typography>
                        {closed ? <Chip size="small" label="Applications closed" /> : <Chip size="small" color="success" label="Hiring" />}
                    </Stack>
                    <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2.5, rowGap: 0.5 }}>
                        <Meta icon={<WorkOutlineIcon fontSize="small" />}>{[job.department, job.employmentType].filter(Boolean).join(' · ')}</Meta>
                        <Meta icon={<PlaceOutlinedIcon fontSize="small" />}>{job.location}</Meta>
                        <Meta icon={<EventOutlinedIcon fontSize="small" />}>{job.deadline ? `Apply by ${formatDisplayDate(job.deadline)}` : null}</Meta>
                    </Stack>
                    {job.summary && <Typography sx={{ mt: 1.5, color: theme.palette.primary.text }}>{job.summary}</Typography>}
                </Box>
                <ExpandMoreIcon sx={{ color: theme.palette.primary.main, transition: 'transform .3s', transform: open ? 'rotate(180deg)' : 'none', mt: 0.5 }} />
            </Box>

            <Collapse in={open} unmountOnExit>
                <Box sx={{ px: { xs: 2, md: 3 }, pb: { xs: 2, md: 3 } }}>
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        {job.vacancies ? <Chip variant="outlined" label={`Vacancies: ${job.vacancies}`} /> : null}
                        {job.experience ? <Chip variant="outlined" label={`Experience: ${job.experience}`} /> : null}
                        {job.salary ? <Chip variant="outlined" label={`Salary: ${job.salary}`} /> : null}
                    </Stack>
                    {job.description && <Box sx={richTextSx} dangerouslySetInnerHTML={{ __html: job.description }} />}

                    {!closed && (
                        <Box sx={{ mt: 2 }}>
                            {job.applyLink ? (
                                <Button variant="contained" disableElevation endIcon={<OpenInNewIcon />} href={job.applyLink} target="_blank" rel="noopener noreferrer" sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                                    Apply now
                                </Button>
                            ) : (
                                <Button variant="contained" disableElevation onClick={() => onApply?.(job)} href="#apply" sx={{ borderRadius: 20, textTransform: 'none', px: 3 }}>
                                    Apply for this role
                                </Button>
                            )}
                        </Box>
                    )}

                    {/* Admin remarks are shown when applications are closed */}
                    {closed && job.applicationRemarks && (
                        <Typography sx={{ mt: 2, color: theme.palette.primary.text, whiteSpace: 'pre-line' }}>{job.applicationRemarks}</Typography>
                    )}
                </Box>
            </Collapse>
        </Box>
    );
}

export default function JobOpenings({ jobs, onApply }) {
    if (!jobs) return null; // CMS unavailable – keep the page as it was
    return (
        <Box sx={{ pt: { xs: 12, md: 15 }, pb: 2, px: { xs: 2, sm: 0 }, fontFamily: theme.typography.fontFamily }}>
            <Container maxWidth="md">
                <Typography sx={{ fontSize: { xs: '2rem', md: '3rem' }, fontWeight: 600, mb: 1, textAlign: 'center', color: theme.palette.secondary.text }}>
                    Current Openings
                </Typography>
                <Typography sx={{ textAlign: 'center', color: '#666', mb: 4 }}>
                    {jobs.length ? 'Find a role that fits you and grow with Great Wall.' : 'There are no open positions right now.'}
                </Typography>
                <Stack spacing={2}>
                    {jobs.map((job) => <JobCard key={job.id} job={job} onApply={onApply} />)}
                </Stack>
            </Container>
        </Box>
    );
}
