// /sitemap.xml – static pages plus every active product, event/news item and blog post.
import { SITE_URL } from '@/lib/site';
import { getBlogs, getNewsList, getProducts } from '@/lib/cms';

export const dynamic = 'force-dynamic';

const STATIC_PAGES = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    { path: '/about', priority: 0.8 },
    { path: '/aac-blocks', priority: 0.9 },
    { path: '/aac-panels', priority: 0.9 },
    { path: '/block-fix-adhesive', priority: 0.8 },
    { path: '/power-mash', priority: 0.8 },
    { path: '/technical-specifications', priority: 0.8 },
    { path: '/project', priority: 0.8 },
    { path: '/testimonials', priority: 0.6 },
    { path: '/reports', priority: 0.6 },
    { path: '/technical-reports', priority: 0.6 },
    { path: '/calculator', priority: 0.6 },
    { path: '/career', priority: 0.6 },
    { path: '/catalogue', priority: 0.7 },
    { path: '/faq', priority: 0.6 },
    { path: '/blog', priority: 0.7 },
    { path: '/event-exhibitions', priority: 0.7 },
    { path: '/contact', priority: 0.8 },
    { path: '/privacy-policy', priority: 0.3 },
    { path: '/terms-conditions', priority: 0.3 },
];

const dateOr = (value, fallback) => {
    const d = value ? new Date(value) : null;
    return d && !Number.isNaN(d.getTime()) ? d : fallback;
};

export default async function sitemap() {
    const now = new Date();
    const [products, news, blogs] = await Promise.all([getProducts(), getNewsList(), getBlogs()]);

    const entries = STATIC_PAGES.map((p) => ({
        url: `${SITE_URL}${p.path}`,
        lastModified: now,
        changeFrequency: p.changeFrequency || 'monthly',
        priority: p.priority,
    }));

    for (const p of products ?? []) {
        entries.push({
            url: `${SITE_URL}${p.path || `/products/${p.slug}`}`,
            lastModified: dateOr(p.updatedAt, now),
            changeFrequency: 'monthly',
            priority: 0.9,
        });
    }

    for (const n of news ?? []) {
        entries.push({
            url: `${SITE_URL}/event-exhibitions/${encodeURIComponent(n.slug)}`,
            lastModified: dateOr(n.updatedAt || n.publishedAt, now),
            changeFrequency: 'monthly',
            priority: 0.6,
        });
    }

    for (const b of blogs ?? []) {
        entries.push({
            url: `${SITE_URL}/blog/${encodeURIComponent(b.slug)}`,
            lastModified: dateOr(b.updatedAt || b.publishedAt, now),
            changeFrequency: 'monthly',
            priority: 0.6,
        });
    }

    return entries;
}
