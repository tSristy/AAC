'use client';

import React, { useMemo, useState } from 'react';
import {
    Box,
    Typography,
    Button,
    Container,
    Dialog,
    DialogContent,
    Grid,
    IconButton,
    Stack,
    Paper,
    Tab,
    Tabs,
    useMediaQuery,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import theme from '@/theme/theme';
import PdfThumbnail from '@/components/ui/PdfThumbnail';

// Built-in list – used only if the CMS can't be reached. Reports are managed in Admin → Test Reports.
const DEFAULT_REPORTS = [
    { id: 1, lab: 'BUET', title: 'Compressive Strength', standard: 'ASTM C1386', labDepartment: 'Dept. of Civil Engineering', productName: 'AAC Blocks', file: '/server/testReport/testReport1.pdf' },
    { id: 2, lab: 'BUET', title: 'Dry Bulk Density', standard: 'ASTM C1386', labDepartment: 'Dept. of Civil Engineering', productName: 'AAC Blocks', file: '/server/testReport/testReport2.pdf' },
    { id: 3, lab: 'BUET', title: 'Moisture Content', standard: 'ASTM C1693', labDepartment: 'Dept. of Civil Engineering', productName: 'AAC Blocks', file: '/server/testReport/testReport3.pdf' },
    { id: 5, lab: 'BUET', title: 'Thermal Conductivity', standard: 'ASTM D7340', labDepartment: 'Dept. of Materials & Metallurgical Eng.', productName: 'AAC Blocks', file: '/server/testReport/testReport5.pdf' },
    { id: 4, lab: 'BCSIR', title: 'Adhesive Analysis', standard: 'Compressive strength, setting time', labDepartment: 'IGCRT', productName: 'Block-Fix Adhesive', file: '/server/testReport/testReport4.pdf' },
];

// Testing institutes shown as tabs (any other lab added in the admin gets its own tab too)
const LAB_TABS = [
    { key: 'BUET', label: 'BUET' },
    { key: 'BCSIR', label: 'BCSIR' },
    { key: 'MIST', label: 'MIST' },
];
const LAB_NAMES = {
    BUET: 'Bangladesh University of Engineering and Technology',
    BCSIR: 'Bangladesh Council of Scientific and Industrial Research',
    MIST: 'Military Institute of Science and Technology',
};

const tabsSx = {
    mb: 4,
    minHeight: 'unset',
    '& .MuiTabs-flexContainer': { gap: 1 },
    '& .MuiTab-root': {
        fontSize: '1.05rem',
        textTransform: 'none',
        fontWeight: 500,
        color: theme.palette.secondary.light,
        minWidth: 'auto',
        minHeight: 'unset',
        px: 2.5,
        py: 1,
        flex: { xs: '0 0 auto', md: '1 1 0' }, // equal-width tabs across the full width (scrolls on phones)
        maxWidth: 'none',
        whiteSpace: 'nowrap',
        borderRadius: 8,
        transition: 'all 0.2s ease',
        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)', color: theme.palette.secondary.text },
    },
    '& .MuiTab-root.Mui-selected': { color: 'white', backgroundColor: theme.palette.primary.main },
    '& .MuiTabs-indicator': { display: 'none' },
};

function PdfViewer({ report, onClose }) {
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
    return (
        <Dialog
            open={Boolean(report)}
            onClose={onClose}
            fullScreen={fullScreen}
            maxWidth="lg"
            fullWidth
            aria-labelledby="pdf-viewer-title"
            slotProps={{ paper: { sx: { height: fullScreen ? '100%' : '92vh' } } }}
        >
            {report && (
                <>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'center', px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}
                    >
                        <PictureAsPdfOutlinedIcon sx={{ color: theme.palette.primary.main }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography id="pdf-viewer-title" fontWeight={600} noWrap>{report.title} — {report.lab}</Typography>
                            <Typography variant="caption" color="text.secondary" noWrap component="div">{[report.labDepartment, report.productName].filter(Boolean).join(' · ')}</Typography>
                        </Box>
                        <Button
                            size="small"
                            startIcon={<DownloadIcon />}
                            href={report.file}
                            download
                            sx={{ textTransform: 'none', display: { xs: 'none', sm: 'inline-flex' } }}
                        >
                            Download
                        </Button>
                        <IconButton href={report.file} target="_blank" rel="noopener noreferrer" aria-label="Open in new tab">
                            <OpenInNewIcon />
                        </IconButton>
                        <IconButton onClick={onClose} aria-label="Close">
                            <CloseIcon />
                        </IconButton>
                    </Stack>
                    <DialogContent sx={{ p: 0, bgcolor: '#525659' }}>
                        <iframe
                            src={`${report.file}#view=FitH`}
                            title={report.title}
                            style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
                        />
                    </DialogContent>
                </>
            )}
        </Dialog>
    );
}

export default function Reports({ items = null }) {
    const reports = items || DEFAULT_REPORTS;
    const [activeTab, setActiveTab] = useState('all');
    const [viewing, setViewing] = useState(null);

    const tabs = useMemo(() => {
        const extra = [...new Set(reports.map((r) => r.lab))].filter((lab) => !LAB_TABS.some((t) => t.key === lab)).map((lab) => ({ key: lab, label: lab }));
        return [{ key: 'all', label: 'All Reports' }, ...LAB_TABS, ...extra];
    }, [reports]);

    const visible = useMemo(
        () => (activeTab === 'all' ? reports : reports.filter((r) => r.lab === activeTab)),
        [activeTab, reports]
    );
    const tabLabel = tabs.find((t) => t.key === activeTab)?.label;

    return (
        <Box sx={{ pt: { xs: 12, md: 15 }, pb: { xs: 6, md: 10 }, bgcolor: 'background.default', fontFamily: theme.typography.fontFamily }}>
            <Container maxWidth="lg">

                {/* Header */}
                <Stack spacing={1} sx={{ mb: 5, alignItems: 'center' }}>
                    <Typography
                        variant="h3"
                        sx={{
                            fontSize: { xs: '1.8rem', md: '2.5rem' },
                            fontWeight: 700,
                            color: theme.palette.secondary.text,
                        }}
                    >
                        Technical Reports
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        Independent laboratory test reports for our products. View online or download as PDF.
                    </Typography>
                </Stack>

                <Tabs
                    value={activeTab}
                    onChange={(_, v) => setActiveTab(v)}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    aria-label="Filter reports by testing institute"
                    sx={tabsSx}
                >
                    {tabs.map((t) => <Tab key={t.key} value={t.key} label={t.label} />)}
                </Tabs>

                {LAB_NAMES[activeTab] && (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: -2, mb: 3 }}>
                        {LAB_NAMES[activeTab]}
                    </Typography>
                )}

                {visible.length === 0 ? (
                    <Paper elevation={0} sx={{ p: 6, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
                        <PictureAsPdfOutlinedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                        <Typography fontWeight={600}>No {tabLabel} reports published yet</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Please contact us if you need test data from this institute.
                        </Typography>
                    </Paper>
                ) : (
                    <Grid container spacing={3}>
                        {visible.map((report) => (
                            <Grid key={report.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        height: '100%',
                                        p: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        borderRadius: 2,
                                        bgcolor: 'background.paper',
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            borderColor: 'primary.main',
                                            boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                                            transform: 'translateY(-3px)',
                                        },
                                    }}
                                >
                                    {/* First page preview (A4 shape, fits the card width) — click to open the full report */}
                                    <Box
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`View ${report.title}`}
                                        onClick={() => setViewing(report)}
                                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setViewing(report)}
                                        sx={{
                                            position: 'relative',
                                            overflow: 'hidden',
                                            borderRadius: 1.5,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            cursor: 'zoom-in',
                                            bgcolor: 'white',
                                            '&:hover .overlay, &:focus-visible .overlay': { opacity: 1 },
                                        }}
                                    >
                                        <PdfThumbnail url={report.file} title={report.title} />
                                        <Box
                                            className="overlay"
                                            sx={{
                                                position: 'absolute',
                                                inset: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                bgcolor: 'rgba(24, 123, 61, 0.55)',
                                                color: 'white',
                                                opacity: 0,
                                                transition: 'opacity 0.2s ease',
                                                gap: 1,
                                                fontWeight: 600,
                                            }}
                                        >
                                            <VisibilityOutlinedIcon /> View Report
                                        </Box>
                                        <Box sx={{ position: 'absolute', top: 10, left: 10, px: 1.25, py: 0.25, borderRadius: 10, bgcolor: theme.palette.primary.main, color: 'white', fontSize: '0.75rem', fontWeight: 600, letterSpacing: 0.5 }}>
                                            {report.lab}
                                        </Box>
                                    </Box>

                                    {/* Report details */}
                                    <Stack direction="row" spacing={1.5} sx={{ mt: 2, mb: 2, alignItems: 'center' }}>
                                        <Box
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 1.5,
                                                bgcolor: 'rgba(47, 211, 88, 0.08)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}
                                        >
                                            <PictureAsPdfOutlinedIcon sx={{ color: theme.palette.primary.main, fontSize: '1.5rem' }} />
                                        </Box>

                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography variant="subtitle2" fontWeight={600} noWrap>
                                                {report.title}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" component="div" noWrap>
                                                {[report.lab, report.labDepartment].filter(Boolean).join(' – ')}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" component="div" noWrap>
                                                {[report.productName, report.standard].filter(Boolean).join(' · ')}
                                            </Typography>
                                        </Box>
                                    </Stack>

                                    <Stack direction="row" spacing={1} sx={{ mt: 'auto' }}>
                                        <Button
                                            variant="contained"
                                            disableElevation
                                            fullWidth
                                            startIcon={<VisibilityOutlinedIcon />}
                                            onClick={() => setViewing(report)}
                                            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, py: 1 }}
                                        >
                                            View PDF
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            fullWidth
                                            startIcon={<DownloadIcon />}
                                            href={report.file}
                                            download
                                            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5, py: 1 }}
                                        >
                                            Download
                                        </Button>
                                    </Stack>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Container>

            <PdfViewer report={viewing} onClose={() => setViewing(null)} />
        </Box>
    );
}
