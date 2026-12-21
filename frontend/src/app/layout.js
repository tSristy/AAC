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
import { outfit } from '@/lib/font';
import { SITE_URL } from '@/lib/site';
import { CONTACT, LOCATIONS, SOCIAL } from '@/data/site';

const SOCIAL_PROFILES = [
  'https://www.facebook.com/p/Great-Wall-AAC-Blocks-61584350425400/',
  'https://www.instagram.com/aac.4xwall/',
  SOCIAL.youtube,
];

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Great Wall AAC Blocks & Panels',
  description: "High quality modern construction materials for your projects. Explore our wide range of AAC blocks, lightweight and durable solutions for efficient building. Contact us for more information.",
  keywords: ['AAC blocks', 'AAC panels', 'autoclaved aerated concrete', 'lightweight blocks Bangladesh', 'Block-Fix Adhesive', 'Power-Mash', 'Great Wall AAC'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Great Wall AAC Blocks & Panels',
    title: 'Great Wall AAC Blocks & Panels',
    description: 'Lightweight, fire-resistant AAC blocks and wall panels for modern construction.',
    url: SITE_URL,
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: 'Great Wall AAC Blocks & Panels' },
  robots: { index: true, follow: true },
};

// Organization details for search engines (name, address, phone, email and social profiles).
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Great Wall AAC Blocks & Panels',
  url: SITE_URL,
  email: CONTACT.email,
  telephone: CONTACT.phoneDisplay,
  address: { '@type': 'PostalAddress', streetAddress: LOCATIONS.headOffice.address, addressCountry: 'BD' },
  contactPoint: [{ '@type': 'ContactPoint', telephone: CONTACT.phoneDisplay, email: CONTACT.email, contactType: 'sales', areaServed: 'BD' }],
  sameAs: SOCIAL_PROFILES,
};


export default async function RootLayout({ children }) {
  const menuProducts = await getMenu();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={outfit.className} style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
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