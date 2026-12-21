'use client';
// Technical specification table – the original design from the Technical Specifications page.
// Used there and on every product page. Rows: { param, value }.
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import theme from '@/theme/theme';

const HAIRLINE = '#e5e3e0';

export default function SpecTable({ rows = [] }) {
    if (!rows.length) return null;

    return (
        <Box
            sx={{
                backgroundColor: 'white',
                p: { xs: 1.5, sm: 3, md: 5 },
                borderRadius: 2,
                boxShadow: 3,
                mb: 5
            }}
        >
            <TableContainer sx={{ border: `1px solid ${HAIRLINE}`, borderRadius: 2, overflowX: 'auto' }}>
                <Table aria-label="technical-specification-table" sx={{ minWidth: { xs: 450, sm: 550 }, width: '100%' }}>
                    <TableHead>
                        <TableRow sx={{ bgcolor: theme.palette.action.hover }}>
                            <TableCell align="left" sx={{ width: '45%', borderBottom: `1px solid ${HAIRLINE}` }}>
                                <Typography sx={{ fontSize: { xs: '0.85rem', sm: '1.1rem' }, fontWeight: 700, color: theme.palette.primary.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Parameter
                                </Typography>
                            </TableCell>
                            <TableCell align="left" sx={{ borderBottom: `1px solid ${HAIRLINE}` }}>
                                <Typography sx={{ fontSize: { xs: '0.85rem', sm: '1.1rem' }, fontWeight: 700, color: theme.palette.primary.text, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Specifications
                                </Typography>
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {rows.map((row, i) => (
                            <TableRow
                                key={row.id ?? `${row.param}-${i}`}
                                sx={{ '&:last-child td': { borderBottom: 0 }, '&:hover': { bgcolor: theme.palette.action.hover } }}
                            >
                                <TableCell align="left" sx={{ borderColor: HAIRLINE, py: { xs: 1.5, sm: 2 } }}>
                                    <Typography sx={{ fontSize: { xs: '0.85rem', sm: '1rem', md: '1.2rem' }, fontWeight: 500, color: theme.palette.primary.text, overflowWrap: 'anywhere' }}>
                                        {row.param}
                                    </Typography>
                                </TableCell>
                                <TableCell align="left" sx={{ borderColor: HAIRLINE, py: { xs: 1.5, sm: 2 } }}>
                                    <Typography sx={{ fontSize: { xs: '0.85rem', sm: '1rem', md: '1.2rem' }, color: theme.palette.secondary.light, fontWeight: 500, overflowWrap: 'anywhere' }}>
                                        {row.value}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
