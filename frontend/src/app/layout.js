import './globals.css';
import theme from '../theme/theme';
import Navbar from '../components/layout/Navbar';
import { ThemeProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import PublicOnly from '@/components/layout/PublicOnly';
import ScrollReveal from '@/components/ui/ScrollReveal';
import { getMenu } from '@/lib/cms';

export const metadata = {
  title: "AAC Blocks & Panels",
  description: "High quality modern construction materials for your projects. Explore our wide range of AAC blocks, lightweight and durable solutions for efficient building. Contact us for more information.",
};


export default async function RootLayout({ children }) {
  const menuProducts = await getMenu();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <PublicOnly><Navbar menuProducts={menuProducts} /></PublicOnly>
            <main style={{ flex: 1 }}>{children}</main>
            <PublicOnly>
              <Footer />
              <WhatsAppButton />
              <ScrollReveal />
            </PublicOnly>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}