// /robots.txt – let search engines crawl the public site, keep admin and API out, point to the sitemap.
import { SITE_URL } from '@/lib/site';

export default function robots() {
    return {
        rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
