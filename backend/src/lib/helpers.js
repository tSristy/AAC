const sanitizeHtmlLib = require('sanitize-html');
const config = require('../config');

/* ── Rich text (blogs, news, jobs) ────────────────────── */
const ALLOWED_IFRAME_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com'];

function sanitizeHtml(html) {
    if (!html) return html;
    return sanitizeHtmlLib(html, {
        allowedTags: [
            'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'code', 'pre',
            'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'iframe', 'mark',
        ],
        allowedAttributes: {
            a: ['href', 'target', 'rel'],
            img: ['src', 'alt', 'title', 'width', 'height'],
            iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'title'],
            th: ['colspan', 'rowspan'],
            td: ['colspan', 'rowspan'],
            '*': ['style'],
        },
        allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/] } },
        allowedSchemes: ['http', 'https', 'mailto', 'tel'],
        allowedSchemesByTag: { img: ['http', 'https'] },
        allowProtocolRelative: false,
        allowedIframeHostnames: ALLOWED_IFRAME_HOSTS,
        transformTags: {
            a: (tagName, attribs) => ({
                tagName,
                attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
            }),
        },
    });
}

/* ── Slugs ────────────────────────────────────────────── */
function slugify(text) {
    return String(text || '')
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 150) || 'item';
}

async function uniqueSlug(Model, base, excludeId) {
    const { Op } = require('sequelize');
    const root = slugify(base);
    let slug = root;
    for (let i = 2; i < 500; i++) {
        const where = { slug };
        if (excludeId) where.id = { [Op.ne]: excludeId };
        // eslint-disable-next-line no-await-in-loop
        const exists = await Model.count({ where });
        if (!exists) return slug;
        slug = `${root}-${i}`;
    }
    return `${root}-${Date.now()}`;
}

/* ── Upload URLs ──────────────────────────────────────────
   MySQL stores "/uploads/…" paths. The API returns full URLs so the website and
   admin can show the files; incoming full URLs are turned back into paths. */
const toAbsolute = (v) => (typeof v === 'string' && v.startsWith('/uploads/') ? `${config.publicUrl}${v}` : v);

function toStored(v) {
    if (typeof v !== 'string') return v;
    const prefix = `${config.publicUrl}/uploads/`;
    return v.startsWith(prefix) ? `/uploads/${v.slice(prefix.length)}` : v;
}

/* ── Revalidation: tell the website to refresh cached pages ── */
async function revalidate(tags) {
    if (!config.revalidateSecret || !tags?.length) return;
    await Promise.all(config.frontendUrls.slice(0, 1).map(async (base) => {
        try {
            const ctrl = new AbortController();
            const t = setTimeout(() => ctrl.abort(), 4000);
            await fetch(`${base}/api/revalidate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': config.revalidateSecret },
                body: JSON.stringify({ tags }),
                signal: ctrl.signal,
            });
            clearTimeout(t);
        } catch (err) {
            console.warn('[revalidate] could not reach website:', err.message);
        }
    }));
}

const clientIp = (req) => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || '';

module.exports = { sanitizeHtml, slugify, uniqueSlug, toAbsolute, toStored, revalidate, clientIp };
