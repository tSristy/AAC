'use client';
// Site-wide scroll effects, added without touching any page's markup:
//  • Sections and cards fade/slide up as they scroll into view (staggered in grids).
//    Only things that start BELOW the screen are animated, so nothing visible ever flickers.
//    The animation classes are removed afterwards so each page's own hover effects keep working.
//  • A thin progress bar at the top shows how far down the page you are.
//  • A "back to top" button appears after scrolling down.
// Everything is switched off for visitors who ask their device for reduced motion.
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Box, Fab, Zoom } from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

const SKIP_INSIDE = '.swiper, [data-no-reveal], .MuiAccordion-root, .MuiDialog-root, form';

function collectTargets(main) {
    const targets = new Set();
    const pageRoot = main.firstElementChild;
    if (!pageRoot) return [];

    // 1. Page sections (direct children of the page)
    const sections = Array.from(pageRoot.children);
    // 2. Cards in grids, and explicitly marked items
    const cards = Array.from(main.querySelectorAll('.MuiGrid-container > .MuiGrid-root, [data-reveal]'));

    for (const el of [...sections, ...cards]) {
        if (el.closest(SKIP_INSIDE)) continue;
        // Don't animate a section that contains animated cards – the cards animate instead.
        if (sections.includes(el) && cards.some((c) => el.contains(c))) continue;
        targets.add(el);
    }
    return Array.from(targets);
}

function ScrollProgress() {
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(frame);
        };
    }, []);
    return (
        <Box
            aria-hidden="true"
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                height: 3,
                width: '100%',
                zIndex: 1400,
                pointerEvents: 'none',
                transformOrigin: '0 50%',
                transform: `scaleX(${progress})`,
                background: 'linear-gradient(90deg, #187b3d, #66cc33)',
                transition: 'transform 0.08s linear',
            }}
        />
    );
}

function BackToTop() {
    const [show, setShow] = useState(false);
    useEffect(() => {
        const onScroll = () => setShow(window.scrollY > 700);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return (
        <Zoom in={show}>
            <Fab
                size="small"
                aria-label="Back to top"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                sx={{
                    position: 'fixed',
                    right: 32,
                    bottom: 96,
                    zIndex: 1300,
                    bgcolor: 'white',
                    color: '#187b3d',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                    '&:hover': { bgcolor: '#187b3d', color: 'white' },
                }}
            >
                <KeyboardArrowUpIcon />
            </Fab>
        </Zoom>
    );
}

export default function ScrollReveal() {
    const pathname = usePathname();

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const main = document.querySelector('main');
        if (!main || !('IntersectionObserver' in window)) return undefined;

        let observer;
        const timers = [];
        const cleanupEl = (el) => {
            el.classList.remove('sr', 'sr-in');
            el.style.removeProperty('--sr-delay');
        };

        // Wait for the new page to paint before measuring.
        const raf = requestAnimationFrame(() => requestAnimationFrame(() => {
            const vh = window.innerHeight;
            const targets = collectTargets(main).filter((el) => {
                const r = el.getBoundingClientRect();
                return r.height > 0 && r.top > vh * 0.92; // only things starting below the fold
            });

            // Stagger cards that share a row/grid
            const siblingIndex = new Map();
            for (const el of targets) {
                const parent = el.parentElement;
                const i = siblingIndex.get(parent) || 0;
                siblingIndex.set(parent, i + 1);
                el.style.setProperty('--sr-delay', `${Math.min(i, 5) * 90}ms`);
                el.classList.add('sr');
            }

            observer = new IntersectionObserver((entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const el = entry.target;
                    observer.unobserve(el);
                    el.classList.add('sr-in');
                    timers.push(setTimeout(() => cleanupEl(el), 1400));
                }
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

            targets.forEach((el) => observer.observe(el));
        }));

        return () => {
            cancelAnimationFrame(raf);
            observer?.disconnect();
            timers.forEach(clearTimeout);
            main.querySelectorAll('.sr').forEach(cleanupEl);
        };
    }, [pathname]);

    return (
        <>
            <ScrollProgress />
            <BackToTop />
        </>
    );
}
