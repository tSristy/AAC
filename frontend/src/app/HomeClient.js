'use client';
import { useEffect, useState } from "react";
import { Box, Button, Container, Divider, Grid, Stack, Typography } from "@mui/material";
import theme from '@/theme/theme';
import BannerCarousel from "@/components/ui/BannerCarousel";
import { useRouter } from "next/navigation";

// Image Imports



import Image from "next/image";
import NonStopCarousel from "@/components/ui/NonStopCarousel";
import SliderCarousel from "@/components/ui/SliderCarousel";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { SOCIAL } from "@/data/site";
import { formatDisplayDate, avatarFor } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Shared responsive values (used across sections)                     */
/* ------------------------------------------------------------------ */
const sectionTitleSx = { fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' }, lineHeight: 1.2 };
const subTitleSx = { fontSize: { xs: '1rem', sm: '1.15rem', md: '1.25rem' } };
const sectionPx = { xs: 2, sm: 5, md: 10 };

const afterBase = {
  content: '""',
  position: "absolute",
  top: { xs: 0, sm: "-50%" },
  left: { xs: 0, sm: "-20%" },
  width: { xs: "100%", sm: "63%" },
  height: { xs: "100%", sm: "220%" },
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  transform: { xs: "none", sm: "rotate(25deg)" },
  clipPath: 'inset(0 100% 0 0)', 
};


const shadeOverlaySx = (delay = 0, options = {}) => {
  const { activeSelector = null, isActive = false } = options;

  const sx = {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    pointerEvents: 'none',
    "&::after": { ...afterBase },
    '@keyframes shadeWipe': {
      '0%': { clipPath: 'inset(0 100% 0 0)' },
      '100%': { clipPath: 'inset(0 0% 0 0)' },
    },
  };

  const animationValue = `shadeWipe 1.3s cubic-bezier(0.4, 0, 0.2, 1) ${delay}s forwards`;

  if (activeSelector) {
    // Only animate while this slide carries the active class
    sx[`${activeSelector} &::after`] = { animation: animationValue };
  } else if (isActive) {
    // Only animate once the JS trigger (e.g. scrolled into view) fires
    sx['&::after'].animation = animationValue;
  }
  // else: stays at the hidden base clip-path, no animation - nothing to see yet

  return sx;
};

export default function Home({ cms = null }) {
  const router = useRouter();

  const heroButtonSx = {
    borderRadius: 20, borderColor: 'white', color: 'white',
    '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' }
  };

  const defaultHeroSection = [];

  // Banner slides from the CMS (admin → Banners); built-in slides if the CMS is unavailable
  const heroSection = cms?.banners ? cms.banners.map((b) => ({
    id: b.id,
    img: b.image,
    video: b.video || null, // uploaded banner video (muted, autoplay) – image is used as its poster
    title: b.title,
    ucp: b.subtitle,
    buttonOpt: b.buttonText && b.buttonLink
      ? <Button variant="outlined" onClick={() => router.push(b.buttonLink)} sx={heroButtonSx}>{b.buttonText}</Button>
      : null
  })) : defaultHeroSection;

  const [defaultProductList] = useState([
    { id: 1, name: "AAC Blocks", img_url: null, hover_img_url: null, url: '/aac-blocks' },
    { id: 2, name: "AAC Panels", img_url: null, hover_img_url: null, url: '/aac-panels' },
    { id: 3, name: "Block-Fix Adhesive", img_url: null, hover_img_url: null, url: '/block-fix-adhesive' },
    { id: 4, name: "Power-Mash", img_url: null, hover_img_url: null, url: '/power-mash' }
  ]);

  // Products marked "Show on homepage" in the admin
  const productList = cms?.products
    ? cms.products.map((p) => ({ id: p.id, name: p.name, img_url: p.cardImage, hover_img_url: p.cardHoverImage || p.cardImage, url: p.url }))
    : defaultProductList;

  // Section photos uploaded in admin (Section images); null = no photo shown
  const sectionImg = (key) => cms?.sectionImages?.find((s) => s.section === key)?.image || null;
  const electricImg = sectionImg('electric');
  const whoWeAreImg = sectionImg('whoWeAre');

  const propsList = [
    {
      id: 1,
      title: "Certified Quality",
      textDescription: "Using high-quality raw materials and advanced technology, ensuring superior strength, durability.",
      icon: null
    },
    {
      id: 2,
      title: "State-of-the-Art Technology",
      textDescription: "Offering excellent thermal insulation, helping to reduce energy consumption and lower heating and cooling costs.",
      icon: null
    },
    {
      id: 3,
      title: "Superior Thermal & Energy Efficiency",
      textDescription: "Lightweight and easy to handle, reducing labor costs and construction time  with energy efficiency.",
      icon: null
    },
    {
      id: 4,
      title: "Sustainable & Environmentally Responsible",
      textDescription: "Environmentally friendly, made from natural materials, and producing less waste during construction.",
      icon: null
    },
    {
      id: 5,
      title: "Cost-Effective, High-Performance Engineering",
      textDescription: "Offering excellent thermal insulation, helping to reduce energy consumption and lower heating and cooling costs.",
      icon: null
    }
  ]

  const defaultTestimonialList = [
    {
      id: 1,
      name: "MD NUR NABI MEHEDI",
      position: "CEO, ABC Construction",
      testimonial: "Great Wall AAC Blocks have transformed our construction projects. Their durability and energy efficiency have significantly improved our building quality, and our clients are thrilled with the results.",
      logo: "https://img.magnific.com/free-photo/young-bearded-man-with-striped-shirt_273609-5677.jpg?w=360"
    },
    {
      id: 2,
      name: "Jane Smith",
      position: "Project Manager, XYZ Builders",
      testimonial: "We have been using Great Wall AAC Blocks for several projects now, and the feedback from our clients has been overwhelmingly positive. The blocks are easy to work with, and the finished buildings are not only strong but also more comfortable for occupants.",
      logo: "https://d113wk4ga3f0l0.cloudfront.net/c?o=eJyVkE9rwzAMxb-LYLfGTpOmS3LtoTA6Bu1hR2MSNXHzx8ZyEpbS7z4HyrIdJ9DhPQn0e7oD6cEWKAbbQg61c4ZyzilmspOz7uVErNAd981aVdWOnC4apjpZIbHBtFqWxIzV5VA4pXveYamkUA47YSyOCif67SWv2TaO-XYf7XbhPs22wflSSbwd3j_e5vMwH6fPutClPDU8XCoSp0ugCt0HYcpupoINNPjlSa_J9RpnXk6qdDXkaRZuoMYF8Sk8stHkr0J-h__Fk0To_sSapEPbSdsQX_fEj8tMX60skCQvsNI8ZalItyMKg_7fvfejZAMWSc0oKitH5ZZcBz9CC4_HN4sgja0=&s=98449b61c298785137ccf2cf8e23077d443b96a5"
    },
    {
      id: 3,
      name: "Michael Johnson",
      position: "Architect, DesignPro",
      testimonial: "As an architect, I appreciate the versatility and sustainability of Great Wall AAC Blocks. They allow for creative designs while also contributing to environmentally responsible construction practices.",
      logo: "https://d113wk4ga3f0l0.cloudfront.net/c?o=eJyVkE9rwzAMxb-LYLfGTpOmS3LtoTA6Bu1hR2MSNXHzx8ZyEpbS7z4HyrIdJ9DhPQn0e7oD6cEWKAbbQg61c4ZyzilmspOz7uVErNAd981aVdWOnC4apjpZIbHBtFqWxIzV5VA4pXveYamkUA47YSyOCif67SWv2TaO-XYf7XbhPs22wflSSbwd3j_e5vMwH6fPutClPDU8XCoSp0ugCt0HYcpupoINNPjlSa_J9RpnXk6qdDXkaRZuoMYF8Sk8stHkr0J-h__Fk0To_sSapEPbSdsQX_fEj8tMX60skCQvsNI8ZalItyMKg_7fvfejZAMWSc0oKitH5ZZcBz9CC4_HN4sgja0=&s=98449b61c298785137ccf2cf8e23077d443b96a5"
    }
  ]

  const testimonialList = cms?.testimonials
    ? cms.testimonials.map((t) => ({ id: t.id, name: t.name, position: t.position, testimonial: t.message, logo: t.photo || avatarFor(t.name) }))
    : defaultTestimonialList;

  const defaultEventList = [
    {
      id: 1,
      title: "World Habitat Day 2026",
      date: "2026",
      location: "Agargaon, Dhaka Bangladesh",
      featured_image: null
    },
    {
      id: 2,
      title: "Great Wall AAC Blocks & Panels at IAB Fair 2026",
      date: "2026",
      location: "IAB Fair Dhaka, Bangladesh",
      featured_image: null
    }
  ]

  const eventList = cms?.news
    ? cms.news.map((n) => ({ id: n.id, slug: n.slug, title: n.title, date: n.dateText || formatDisplayDate(n.publishedAt), location: n.location, summary: n.excerpt, featured_image: n.featuredImage }))
    : defaultEventList;

  const [defaultClientList] = useState([
    { id: 1, title: "Client 1", featured_image: null },
    { id: 2, title: "Client 2", featured_image: null },
    { id: 4, title: "Client 4", featured_image: null },
    { id: 5, title: "Client 5", featured_image: null },
    { id: 6, title: "Client 6", featured_image: null },
    { id: 7, title: "Client 7", featured_image: null },
    { id: 8, title: "Client 8", featured_image: null },
    { id: 9, title: "Client 9", featured_image: null },
    { id: 10, title: "Client 10", featured_image: null },
    { id: 11, title: "Client 11", featured_image: null },
    { id: 12, title: "Client 12", featured_image: null },
    { id: 13, title: "Client 13", featured_image: null }
  ]);

  const clientList = cms?.clients
    ? cms.clients.map((c) => ({ id: c.id, title: c.name, featured_image: c.logo }))
    : defaultClientList;

  // Accepts a full YouTube link (watch, youtu.be, shorts, embed) or a bare 11-character video ID
  const youtubeIdFrom = (value) => {
    const s = String(value || '').trim();
    const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
  };

  // Latest videos from the admin (Videos); the carousel skips any link it can't read
  const videoSlides = (cms?.videos || [])
    .map((v) => ({ id: v.id, title: v.title, youtubeId: youtubeIdFrom(v.youtubeUrl), description: v.description }))
    .filter((v) => v.youtubeId);

  // Trigger the Electric section's shade wipe only once it scrolls into view
  const [electricRef, setElectricRef] = useState(null); // callback-ref target
  const [isElectricInView, setIsElectricInView] = useState(false);

  useEffect(() => {
    if (!electricRef) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsElectricInView(true);
          observer.disconnect(); // one-time reveal; remove this line to replay every time it re-enters view
        }
      },
      { threshold: 0.25 } // fires once ~25% of the section is visible
    );

    observer.observe(electricRef);
    return () => observer.disconnect();
  }, [electricRef]);


  return (
    <Box sx={{ overflowX: 'hidden' }}>
      <BannerCarousel>
        {heroSection.map((item) => (
          <Box key={item.id} sx={{ position: 'relative', width: '100%', height: '100%' }}>
            {item.video ? (
              <Box
                component="video"
                src={item.video}
                poster={typeof item.img === 'string' ? item.img : undefined}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`Slide ${item.id}`}
                sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : item.img ? (
              <Image
                src={item.img}
                alt={`Slide ${item.id}`}
                fill
                style={{ objectFit: 'cover' }}
                priority
                unoptimized={typeof item.img === 'string'}
              />
            ) : null}
            <Box sx={shadeOverlaySx(0.15, { activeSelector: '.swiper-slide-active' })} />
            <Container maxWidth="xl" sx={{ position: 'relative', height: '100%', zIndex: 1 }}>
              <Grid container sx={{ height: '100%' }}>
                <Grid size={{ xs: 12, sm: 8, md: 6 }} sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ color: 'white', px: { xs: 1, sm: 2, md: 4 } }}>
                    <Typography variant="h3" sx={{ fontWeight: '550', fontSize: { xs: '1.6rem', sm: '2.1rem', md: '3rem' }, lineHeight: 1.2 }}>{item.title}</Typography>
                    <Typography variant="h6" sx={{ mt: { xs: 1, md: 0 }, ...subTitleSx }}>{item.ucp}</Typography>
                    <Box sx={{ mt: 2 }}>{item.buttonOpt}</Box>
                  </Box>
                </Grid>
              </Grid>
            </Container>
          </Box>
        ))}
      </BannerCarousel>


      {/* PRODUCT SECTION */}
      <Box sx={{ width: '100%', overflow: 'hidden' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ height: { xs: '900px', sm: '350px', md: '550px' } }}>
          {productList.map((product) => (
            <Box key={product.id} onClick={() => router.push(product.url)} sx={{
              flex: 1,
              position: 'relative',
              backgroundImage: product.img_url ? `url(${product.img_url})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transition: 'all 0.3s ease-in-out',
              cursor: 'pointer',
              "&:hover": {
                flex: 1.2,
                backgroundImage: product.hover_img_url ? `url(${product.hover_img_url})` : 'none',
              }
            }}>
              <Stack direction="column" spacing={2} sx={{
                position: 'absolute', top: 0, left: 0, width: '100%', justifyContent: 'space-around', alignItems: 'center',
                height: '100%', bgcolor: 'rgba(0, 0, 0, 0.4)', color: 'white', p: 2
              }}>
                <Typography variant='h4' sx={{ textAlign: 'center', fontWeight: '550', fontSize: { xs: '1.6rem', sm: '1.15rem', md: '2.125rem' } }}>{product.name}</Typography>
                <Button variant='outlined' sx={{ borderRadius: 20, borderColor: 'white', color: 'white', fontSize: { sm: '0.75rem', md: '0.875rem' }, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}>
                  Know more
                </Button>
              </Stack>
            </Box>
          ))}
        </Stack>
      </Box>


      {/* Why Choose Us */}
      <Box sx={{ py: { xs: 5, md: 10 }, px: { xs: 1, sm: 0 }, bgcolor: theme.palette.secondary.main }}>
        <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', ...sectionTitleSx }}>Why Choose Us</Typography>
        <Container>
          <Grid container spacing={2} sx={{ justifyContent: 'center', alignItems: 'center' }}>
            {
              propsList.map((prop, index) => (
                <Grid size={{ xs: 12, md: 6, lg: 'auto' }} key={index}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', textAlign: 'center', justifyContent: { xs: 'flex-start', md: 'center' } }}>
                    {prop.icon && <Box component="img" src={prop.icon} alt={prop.title} sx={{ width: { xs: '48px', md: '60px' }, height: { xs: '48px', md: '60px' }, flexShrink: 0 }} />}
                    <Typography sx={{ fontSize: { xs: '1rem', md: '1.1rem' }, fontWeight: '500', textAlign: { xs: 'left', lg: 'center' } }} color={theme.palette.primary.text}>{prop.title}</Typography>
                  </Stack>
                </Grid>
              ))
            }
          </Grid>
          <Typography sx={{ mt: 4, color: theme.palette.primary.text, textTransform: 'none', fontSize: { xs: '1rem', md: '1.1rem' }, textAlign: 'center' }}>
            {`Combining superior strength, lightweight efficiency, and sustainable engineering, Great Wall AAC Blocks & Panels ensures your project is completed with exceptional quality, accelerated timelines, and optimized costs. Build better, faster, and smarter the intelligent choice for your construction.`}
          </Typography>
        </Container>
      </Box>


      {/* Trusted by */}
      <Box sx={{ py: { xs: 5, md: 10 }, px: sectionPx }}>
        <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', ...sectionTitleSx }}>Trusted by</Typography>
        <Typography variant='h6' sx={{ mb: 3, color: theme.palette.primary.text, textAlign: 'center', ...subTitleSx }}>Preferred choice of top-tier clients for quality-driven solutions.</Typography>

        <NonStopCarousel itemName='client'>
          {clientList.length > 0 && clientList.map(item => item.featured_image && (
            <Box component="img" key={item.id} src={item.featured_image} loading="lazy"
              decoding="async" alt={item.title} sx={{
                width: 'auto',
                aspectRatio: '1/1', height: { xs: '80px', md: '120px' }, objectFit: 'contain',
                "&:hover": { bgcolor: '#f8f8f8', borderRadius: 2 }
              }} />
          ))}
        </NonStopCarousel>
      </Box>


      {/* Who we are */}
      <Box sx={{ py: { xs: 5, md: 10 }, px: { xs: 2, sm: 4, md: 10 } }}>
        <Grid container spacing={4} direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
          

          {whoWeAreImg && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Box component="img" src={whoWeAreImg} alt="Great Wall" sx={{ width: '100%', height: 'auto', display: 'block' }} />
            </Grid>
          )}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box>
              <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'left', ...sectionTitleSx }}>Who We Are</Typography>

              <Typography sx={{ whiteSpace: 'pre-line', mb: 3, color: theme.palette.primary.text, textTransform: 'none', fontSize: { xs: '1rem', md: '1.1rem' }, textAlign: { xs: 'left', md: 'justify' } }}>{`Great Wall AAC Block & Panels is a leading manufacturer of premium Autoclaved Aerated Concrete (AAC) blocks, panels, lentils and counter in Bangladesh. Built on a foundation of innovation, sustainability, and uncompromising quality, we are committed to delivering advanced construction solutions that meet the evolving demands of modern infrastructure.\n
              Our AAC products are engineered using state-of-the-art technology and rigorously tested by Bangladesh University of Engineering and Technology (BUET), Military Institute of Science and Technology (MIST) and Bangladesh Council of Scientific and Industrial Research (BCSIR) ensuring superior performance, durability, and reliability.
              `}
              </Typography>

              <Button variant='outlined' onClick={() => router.push('/about')} sx={{ borderRadius: 20, borderColor: theme.palette.primary.main, color: theme.palette.primary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}>
                View More
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>


      {/* Electric */}
      <Box ref={setElectricRef} sx={{ position: 'relative' }}>
        <Box sx={shadeOverlaySx(0, { isActive: isElectricInView })} />
        <Box sx={{
          p: { xs: 3, sm: 5, md: 10 },
          height: { xs: 'auto', md: '650px' },
          minHeight: { xs: '420px', md: 0 },
          backgroundImage: electricImg ? `url(${electricImg})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}>
          <Grid container spacing={4} direction="row"
            sx={{
              justifyContent: "space-between", alignItems: "center",
              position: 'relative', zIndex: 1,
            }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.main, fontWeight: '550', textAlign: 'left', fontSize: { xs: '1.5rem', sm: '2rem', md: '3rem' }, lineHeight: 1.2 }}>AAC BLOCKS SAVES UPTO 30% ON ELECTRICITY COST</Typography>

              <Box sx={{ width: '90%'}}>
                <Typography sx={{ whiteSpace: 'pre-line', mb: 3, color: theme.palette.secondary.main, textTransform: 'none', fontSize: { xs: '1rem', md: '1.1rem' }, textAlign: { xs: 'left', md: 'justify' } }}>{`In modern construction, energy efficiency is no longer optional—it is a core requirement for sustainable, cost-effective buildings. Autoclaved Aerated Concrete (AAC) blocks offer a revolutionary approach to thermal insulation, helping property owners achieve significant, long-term savings on electricity bills.`}
                </Typography>

                <Button variant='outlined' onClick={() => router.push('/aac-blocks#electric')} sx={{ borderRadius: 20, borderColor: theme.palette.secondary.main, color: theme.palette.secondary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}>
                  View More
                </Button>
              </Box>

            </Grid>

            {/* <Grid size={{ xs: 12, md: 6 }}>
            <Box component="img" src={null} alt='Great Wall'
              sx={{
                p: { sm: 0, md: 5 },
                width: '100%',
              }} />
          </Grid> */}
          </Grid>
        </Box>
      </Box>



      {/* Video Gallery – latest 5 videos from the admin (Videos); built-in slides if the CMS can't be reached */}
      {(!cms || videoSlides.length > 0) && (
      <Box sx={{ py: { xs: 5, md: 10 } }}>
        <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', ...sectionTitleSx }}>Video Gallery</Typography>

        {cms ? <SliderCarousel slides={videoSlides} /> : <SliderCarousel />}

        <Box sx={{ textAlign: 'center', mt: { xs: 3, md: 5 } }}>
          <Button
            variant="contained"
            href={SOCIAL.youtube}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<YouTubeIcon />}
            disableElevation
            sx={{
              borderRadius: 20, px: 3.5, py: 1.2, textTransform: 'none', fontSize: '1rem',
              bgcolor: theme.palette.primary.main,
              '&:hover': { bgcolor: theme.palette.footer.main },
            }}
          >
            View all on YouTube
          </Button>
        </Box>
      </Box>
      )}



      {/* Testimonial */}
      <Box sx={{ py: { xs: 5, md: 10 }, px: sectionPx }}>
        <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, fontWeight: '550', textAlign: 'center', ...sectionTitleSx }}>Testimonials</Typography>
        <Typography variant='h6' sx={{ mb: 5, color: theme.palette.primary.text, textAlign: 'center', ...subTitleSx }}>Success stories straight from our Clients Nationwide.</Typography>

        <Grid container spacing={{ xs: 2, md: 4 }} sx={{ justifyContent: 'center', alignItems: 'stretch' }}>
          {
            testimonialList.map((testimonial, index) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={index}>
                <Box sx={{
                  boxShadow: 1,
                  borderRadius: 3,
                  p: { xs: 2, md: 3 },
                  height: '100%',
                  '&:hover': {
                    cursor: 'pointer',
                    boxShadow: 6,
                    transition: 'box-shadow 0.3s ease-in-out',
                  }
                }}>
                  <Typography sx={{ mt: 2, fontSize: { xs: '1rem', md: '1.1rem' }, color: theme.palette.primary.text }}>{testimonial.testimonial.substring(0, 200)}...</Typography>
                  <Divider sx={{ my: 2 }} />
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                    <img src={testimonial.logo} alt={testimonial.name} style={{ width: '50px', height: '50px', borderRadius: '50%', flexShrink: 0, objectFit: 'cover' }} />
                    <Box>
                      <Typography variant='h6' sx={{ color: theme.palette.primary.text, textAlign: 'left', fontSize: { xs: '1rem', md: '1.25rem' } }}>{testimonial.name}</Typography>
                      <Typography sx={{ fontSize: '0.9rem', color: '#666' }}>{testimonial.position}</Typography>
                    </Box>
                  </Stack>
                </Box>
              </Grid>
            ))}
        </Grid>

        <Box sx={{ pt: 5, display: 'flex', justifyContent: 'center' }}>
          <Button variant='outlined' onClick={() => router.push('/testimonials')} sx={{ borderRadius: 20, borderColor: theme.palette.primary.main, color: theme.palette.primary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}>
            View More
          </Button>
        </Box>
      </Box>



      {/* Event & Exhibitions */}
      <Box sx={{ py: { xs: 5, md: 10 }, px: sectionPx, bgcolor: theme.palette.secondary.main }}>
        <Typography variant='h3' sx={{ mb: 3, color: theme.palette.secondary.text, textAlign: 'center', fontWeight: '550', ...sectionTitleSx }}>Event & Exhibitions</Typography>

        <Grid container spacing={{ xs: 2, md: 4 }} sx={{ justifyContent: 'center', alignItems: 'stretch' }}>
          {
            eventList.map((event, index) => (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={index}>
                <Box
                  role="link"
                  tabIndex={0}
                  aria-label={event.title}
                  onClick={() => router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}
                  onKeyDown={(e) => e.key === 'Enter' && router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}
                  sx={{
                  bgcolor: 'white',
                  borderRadius: 3,
                  boxShadow: 1,
                  p: 2,
                  height: '100%',
                  '&:hover': {
                    cursor: 'pointer',
                    boxShadow: 6,
                    transition: 'box-shadow 0.3s ease-in-out',
                  }
                }}>

                  {event.featured_image && <Box component="img" src={event.featured_image} alt={event.title} sx={{ width: '100%', height: { xs: '180px', md: '200px' }, objectFit: 'cover', borderRadius: 2 }} />}
                  <Typography sx={{ mt: 2, fontSize: '0.9rem', color: '#666' }}>{event.date} | {event.location}</Typography>
                  <Typography variant='h6' sx={{ color: theme.palette.primary.text, fontWeight: '600', fontSize: { xs: '1.05rem', md: '1.25rem' } }}>{event.title}</Typography>
                  {event.summary && (
                    <Typography
                      sx={{
                        mt: 1, color: '#555', fontSize: '0.95rem', lineHeight: 1.6, textAlign: 'justify',
                        display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }}
                    >
                      {event.summary}
                    </Typography>
                  )}
                  <Typography sx={{ cursor: 'pointer', fontSize: { xs: '1rem', md: '1.1rem' }, mt: 2, color: theme.palette.primary.main }} onClick={() => router.push(event.slug ? `/event-exhibitions/${event.slug}` : `/event-exhibitions`)}>
                    Read more
                  </Typography>
                </Box>
              </Grid>

            ))}
        </Grid>

        <Box sx={{ pt: 5, display: 'flex', justifyContent: 'center' }}>
          <Button variant='outlined' onClick={() => router.push('/event-exhibitions')} sx={{ borderRadius: 20, borderColor: theme.palette.primary.main, color: theme.palette.primary.main, '&:hover': { borderColor: 'transparent', bgcolor: theme.palette.primary.main, color: 'white' } }}>
            View More
          </Button>
        </Box>
      </Box>


    </Box>
  );
}
