'use client';
import theme from "@/theme/theme";
import { Box, Container, Typography } from "@mui/material";
import AacCalculator from "@/components/ui/AacCalculator";

export default function CalculatorPage() {
    return (
        <Box sx={{ pt: 13, pb: 7 }}>
            <Container maxWidth="lg">
                <Typography
                    variant="h3"
                    sx={{
                        mb: { xs: 3, md: 5 },
                        color: theme.palette.secondary.text,
                        textAlign: 'center',
                        fontWeight: '550',
                        fontSize: { xs: '1.8rem', sm: '2.3rem', md: '3rem' }
                    }}
                >
                    AAC Calculator
                </Typography>

                <AacCalculator defaultProduct="block" showProductSelect={false} />
            </Container>
        </Box>
    );
}
