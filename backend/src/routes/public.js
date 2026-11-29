// Read-only API used by the website. No login needed; only active/published content is returned.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { Op } = require('sequelize');
const M = require('../models');
const { serialize } = require('../lib/crud');
const { clientIp } = require('../lib/helpers');

const router = express.Router();

// Let browsers/CDNs cache public content briefly; the website also caches and is refreshed on change.
router.use((req, res, next) => {
    if (req.method === 'GET') res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    next();
});

const list = (rows) => rows.map(serialize);
const featureInclude = { model: M.ProductFeature, as: 'features', attributes: ['id', 'title', 'description', 'icon', 'sortOrder'] };
const featureOrder = [[{ model: M.ProductFeature, as: 'features' }, 'sortOrder', 'ASC'], [{ model: M.ProductFeature, as: 'features' }, 'id', 'ASC']];
const productUrl = (p) => p.path || `/products/${p.slug}`;
const withUrl = (p) => ({ ...serialize(p), url: productUrl(p) });
// Published and not scheduled for the future (evaluated on every request)
const published = () => ({ isPublished: true, publishedAt: { [Op.lte]: new Date() } });
const byOrder = [['sortOrder', 'ASC'], ['id', 'ASC']];

/* Homepage: everything in one request */
router.get('/home', async (req, res) => {
    const [banners, products, clients, testimonials, news] = await Promise.all([
        M.Banner.findAll({ where: { isActive: true }, order: byOrder }),
        M.Product.findAll({ where: { isActive: true, showOnHome: true }, order: byOrder, attributes: ['id', 'name', 'slug', 'path', 'cardImage', 'cardHoverImage'] }),
        M.Client.findAll({ where: { isActive: true }, order: byOrder }),
        M.Testimonial.findAll({ where: { isActive: true, showOnHome: true }, order: byOrder, limit: 3 }),
        M.News.findAll({ where: { ...published(), showOnHome: true }, order: [['publishedAt', 'DESC']], limit: 3, attributes: { exclude: ['content'] } }),
    ]);
    res.json({ banners: list(banners), products: products.map(withUrl), clients: list(clients), testimonials: list(testimonials), news: list(news) });
});

/* Header "Products" dropdown */
router.get('/menu', async (req, res) => {
    const products = await M.Product.findAll({ where: { isActive: true, showInMenu: true }, order: byOrder, attributes: ['id', 'name', 'slug', 'path', 'menuImage'] });
    res.json({ products: products.map(withUrl) });
});

/* Products */
router.get('/products', async (req, res) => {
    const products = await M.Product.findAll({ where: { isActive: true }, order: byOrder });
    res.json({ items: products.map(withUrl) });
});

router.get('/products/:slug', async (req, res) => {
    const product = await M.Product.findOne({
        where: { slug: req.params.slug, isActive: true },
        include: [featureInclude, { model: M.Faq, as: 'faqs', where: { isActive: true }, required: false, attributes: ['id', 'question', 'answer', 'sortOrder'] }],
        order: [...featureOrder, [{ model: M.Faq, as: 'faqs' }, 'sortOrder', 'ASC']],
    });
    if (!product) return res.status(404).json({ error: 'Not found.' });
    res.json(withUrl(product));
});

/* Testimonials */
router.get('/testimonials', async (req, res) => {
    res.json({ items: list(await M.Testimonial.findAll({ where: { isActive: true }, order: byOrder })) });
});

/* Clients */
router.get('/clients', async (req, res) => {
    res.json({ items: list(await M.Client.findAll({ where: { isActive: true }, order: byOrder })) });
});

/* Test reports */
router.get('/reports', async (req, res) => {
    res.json({ items: list(await M.TestReport.findAll({ where: { isActive: true }, order: byOrder })) });
});

/* News & events */
router.get('/news', async (req, res) => {
    const where = { ...published() };
    if (['event', 'news', 'article'].includes(req.query.type)) where.type = req.query.type;
    const items = await M.News.findAll({ where, order: [['publishedAt', 'DESC'], ['id', 'DESC']], attributes: { exclude: ['content'] } });
    res.json({ items: list(items) });
});

router.get('/news/:slug', async (req, res) => {
    const item = await M.News.findOne({ where: { slug: req.params.slug, ...published() } });
    if (!item) return res.status(404).json({ error: 'Not found.' });
    res.json(serialize(item));
});

/* Blog */
router.get('/blogs', async (req, res) => {
    const items = await M.Blog.findAll({ where: published(), order: [['publishedAt', 'DESC'], ['id', 'DESC']], attributes: { exclude: ['content'] } });
    res.json({ items: list(items) });
});

router.get('/blogs/:slug', async (req, res) => {
    const item = await M.Blog.findOne({ where: { slug: req.params.slug, ...published() } });
    if (!item) return res.status(404).json({ error: 'Not found.' });
    res.json(serialize(item));
});

/* FAQ grouped by product: General first, then each product that has questions */
router.get('/faqs', async (req, res) => {
    const [faqs, products] = await Promise.all([
        M.Faq.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC'], ['id', 'ASC']], attributes: ['id', 'question', 'answer', 'productId'] }),
        M.Product.findAll({ where: { isActive: true }, order: byOrder, attributes: ['id', 'name', 'slug'] }),
    ]);
    const groups = [{ key: 'general', label: 'General', items: faqs.filter((f) => !f.productId).map((f) => f.toJSON()) }];
    for (const p of products) {
        const items = faqs.filter((f) => f.productId === p.id).map((f) => f.toJSON());
        if (items.length) groups.push({ key: p.slug, label: p.name, items });
    }
    res.json({ groups: groups.filter((g) => g.items.length) });
});

/* Careers */
router.get('/jobs', async (req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const items = await M.Job.findAll({
        where: { isActive: true, [Op.or]: [{ deadline: null }, { deadline: { [Op.gte]: today } }] },
        order: [['sortOrder', 'ASC'], ['id', 'DESC']],
    });
    res.json({ items: list(items) });
});

/* Contact form */
const contactLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many messages. Please try again in a few minutes.' },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUBJECTS = ['Product Inquiry', 'Technical Support', 'Other'];
const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

router.post('/contact', contactLimiter, async (req, res) => {
    const body = req.body || {};
    if (body.website) return res.json({ ok: true }); // honeypot – silently ignore bots

    const entry = {
        name: clean(body.name, 120),
        email: clean(body.email, 160).toLowerCase(),
        mobile: clean(body.mobile, 40) || null,
        subject: SUBJECTS.includes(body.subject) ? body.subject : 'Other',
        message: clean(body.message, 5000),
    };
    const errors = {};
    if (!entry.name) errors.name = 'Please enter your name.';
    if (!EMAIL_RE.test(entry.email)) errors.email = 'Please enter a valid email address.';
    if (entry.mobile && !/^[+\d][\d\s-]{5,}$/.test(entry.mobile)) errors.mobile = 'Please enter a valid mobile number.';
    if (!entry.message) errors.message = 'Please enter a message.';
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: errors });

    await M.ContactMessage.create({ ...entry, ip: clientIp(req).slice(0, 64), userAgent: (req.get('user-agent') || '').slice(0, 255) });
    res.status(201).json({ ok: true });
});

module.exports = router;
