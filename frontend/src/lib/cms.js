// Server-side reads from the CMS API.
//
// Every function returns `null` when the API can't be reached. Pages then fall back to
// the content that was hardcoded before the CMS existed, so the website never breaks
// (also during `next build` when the API isn't running).
//
// Responses are cached and refreshed (a) every 5 minutes and (b) instantly when the
// admin saves something (the API calls /api/revalidate with the matching tag).
import 'server-only';

const API_URL = (process.env.CMS_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const REVALIDATE_SECONDS = 300;

// The API stores uploads as "/uploads/...". Browsers need the full API address,
// otherwise they request the same path on the website and get a 404.
const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL || API_URL).replace(/\/$/, '');
const absoluteUploads = (value) => {
    if (typeof value === 'string') return value.startsWith('/uploads/') ? `${PUBLIC_API_URL}${value}` : value;
    if (Array.isArray(value)) return value.map(absoluteUploads);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, absoluteUploads(v)]));
    return value;
};

async function get(path, tags) {
    try {
        const res = await fetch(`${API_URL}/api/public${path}`, {
            next: { revalidate: REVALIDATE_SECONDS, tags },
            signal: AbortSignal.timeout(8000),
        });
        if (res.status === 404) return { notFound: true };
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return absoluteUploads(await res.json());
    } catch (err) {
        if (process.env.NODE_ENV !== 'production' || process.env.CMS_DEBUG) {
            console.warn(`[cms] ${path} unavailable – using built-in content (${err.message})`);
        }
        return null;
    }
}

const items = (data) => (data && !data.notFound ? data.items : null);

export const getHome = () => get('/home', ['home', 'banners', 'products', 'clients', 'testimonials', 'videos', 'news', 'sectionImages']);
export const getMenu = async () => (await get('/menu', ['menu', 'products']))?.products ?? null;
export const getProducts = async () => items(await get('/products', ['products']));
export const getProduct = (slug) => get(`/products/${encodeURIComponent(slug)}`, ['products', 'faqs', 'specs']);
export const getProjects = async () => items(await get('/projects', ['projects']));
export const getSpecs = async () => items(await get('/specs', ['products', 'specs']));
export const getTestimonials = async () => items(await get('/testimonials', ['testimonials']));
export const getCatalogues = async () => items(await get('/catalogues', ['catalogues']));
export const getReports = async () => items(await get('/reports', ['reports']));
export const getNewsList = async () => items(await get('/news', ['news']));
export const getNewsItem = (slug) => get(`/news/${encodeURIComponent(slug)}`, ['news']);
export const getBlogs = async () => items(await get('/blogs', ['blogs']));
export const getBlog = (slug) => get(`/blogs/${encodeURIComponent(slug)}`, ['blogs']);
export const getFaqGroups = async () => (await get('/faqs', ['faqs']))?.groups ?? null;
export const getJobs = async () => items(await get('/jobs', ['jobs']));
export const getSectionImages = async () => items(await get('/section-images', ['sectionImages']));
