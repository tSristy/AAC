// Read-only API used by the website. No login needed; only active/published content is returned.
const path = require('path');
const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const { Op } = require('sequelize');
const M = require('../models');
const config = require('../config');
const { serialize } = require('../lib/crud');
const { clientIp } = require('../lib/helpers');
const { saveResume, UploadError } = require('../lib/upload');
const { sendMail } = require('../lib/mailer');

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
const newestFirst = [['createdAt', 'DESC'], ['id', 'DESC']];
router.get('/home', async (req, res) => {
    const [banners, products, clients, testimonials, videos, news, sectionImages] = await Promise.all([
        M.Banner.findAll({ where: { isActive: true }, order: byOrder }),
        M.Product.findAll({ where: { isActive: true, showOnHome: true }, order: byOrder, attributes: ['id', 'name', 'slug', 'path', 'cardImage', 'cardHoverImage'] }),
        M.Client.findAll({ where: { isActive: true }, order: byOrder }),
        // Latest 5 testimonials ticked "Show on homepage" in admin
        M.Testimonial.findAll({ where: { isActive: true, showOnHome: true }, order: newestFirst, limit: 5 }),
        // Latest 5 active videos for the homepage gallery
        M.Video.findAll({ where: { isActive: true }, order: newestFirst, limit: 5 }),
        M.News.findAll({ where: { ...published(), showOnHome: true }, order: [['publishedAt', 'DESC']], limit: 3, attributes: { exclude: ['content'] } }),
        M.SectionImage.findAll({ where: { isActive: true }, order: byOrder }),
    ]);
    res.json({ banners: list(banners), products: products.map(withUrl), clients: list(clients), testimonials: list(testimonials), videos: list(videos), news: list(news), sectionImages: list(sectionImages) });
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
        include: [
            featureInclude,
            { model: M.TechSpec, as: 'specs', attributes: ['id', 'param', 'value', 'sortOrder'] },
            { model: M.Faq, as: 'faqs', where: { isActive: true }, required: false, attributes: ['id', 'question', 'answer', 'sortOrder'] },
        ],
        order: [...featureOrder, [{ model: M.TechSpec, as: 'specs' }, 'sortOrder', 'ASC'], [{ model: M.Faq, as: 'faqs' }, 'sortOrder', 'ASC']],
    });
    if (!product) return res.status(404).json({ error: 'Not found.' });
    res.json(withUrl(product));
});

/* Technical specifications: every product that has rows, with its rows in order */
router.get('/specs', async (req, res) => {
    const products = await M.Product.findAll({
        where: { isActive: true },
        order: byOrder,
        attributes: ['id', 'name', 'slug', 'path'],
        include: [{ model: M.TechSpec, as: 'specs', attributes: ['id', 'param', 'value', 'sortOrder'] }],
    });
    const items = products
        .map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            url: productUrl(p),
            specs: p.specs.map((s) => ({ id: s.id, param: s.param, value: s.value, sortOrder: s.sortOrder })).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
        }))
        .filter((p) => p.specs.length > 0);
    res.json({ items });
});

/* Projects: all published, grouped by category on the website */
router.get('/section-images', async (req, res) => {
    const rows = await M.SectionImage.findAll({ where: { isActive: true }, order: byOrder });
    res.json({ items: list(rows) });
});

router.get('/projects', async (req, res) => {
    const items = await M.Project.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC'], ['id', 'DESC']] });
    res.json({ items: list(items) });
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

/* Product catalogues */
router.get('/catalogues', async (req, res) => {
    res.json({ items: list(await M.Catalogue.findAll({ where: { isActive: true }, order: byOrder })) });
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

/* Career application for one job opening: saved to the database AND emailed to the career inbox */
const applyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many applications from this network. Please try again later.' },
});

const resumeUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 3 * 1024 * 1024, files: 1 },
}).single('resume');

router.post('/jobs/:id/apply', applyLimiter, (req, res, next) => {
    resumeUpload(req, res, async (err) => {
        try {
            if (err) throw new UploadError(err.code === 'LIMIT_FILE_SIZE' ? 'Resume is too large (max 3 MB).' : 'Upload failed. Please try again.');

            const job = await M.Job.findOne({ where: { id: Number.parseInt(req.params.id, 10) || 0, isActive: true } });
            if (!job) return res.status(404).json({ error: 'This job opening is no longer available.' });
            if (!job.acceptingApplications) {
                return res.status(409).json({ error: job.applicationRemarks || 'Applications are closed for this position.' });
            }

            const body = req.body || {};
            const entry = {
                name: clean(body.name, 120),
                email: clean(body.email, 160).toLowerCase(),
                phone: clean(body.phone, 40),
                address: clean(body.address, 300),
                coverLetter: clean(body.coverLetter, 3000),
            };
            const errors = {};
            if (!entry.name) errors.name = 'Please enter your full name.';
            if (!EMAIL_RE.test(entry.email)) errors.email = 'Please enter a valid email address.';
            if (!/^[+\d][\d\s-]{5,}$/.test(entry.phone)) errors.phone = 'Please enter a valid mobile number.';
            if (!entry.address) errors.address = 'Please enter your address.';
            if (!req.file) errors.resume = 'Please upload your resume (PDF, DOC or DOCX, max 3 MB).';
            if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: errors });

            const resume = await saveResume(req.file);
            const application = await M.JobApplication.create({
                ...entry,
                jobId: job.id,
                jobTitle: job.title,
                resume: resume.url,
                ip: clientIp(req).slice(0, 64),
            });

            // Email the application (with the resume attached). The record is already saved, so a mail failure is only logged.
            const resumeFile = path.join(config.uploadDir, resume.url.replace(/^\/uploads\//, ''));
            sendMail({
                to: config.careerEmail,
                replyTo: entry.email,
                subject: `New application: ${job.title} – ${entry.name}`,
                text: [
                    `Position: ${job.title}`,
                    `Name: ${entry.name}`,
                    `Email: ${entry.email}`,
                    `Mobile: ${entry.phone}`,
                    `Address: ${entry.address}`,
                    '',
                    'Cover letter:',
                    entry.coverLetter || '(none)',
                ].join('\n'),
                attachments: [{ filename: `${entry.name} - ${job.title}${path.extname(resumeFile)}`, path: resumeFile }],
            }).catch((e) => console.error('[career] email failed for application', application.id, e.message));

            res.status(201).json({ ok: true, message: 'Thank you! Your application has been submitted.' });
        } catch (e) {
            next(e);
        }
    });
});

module.exports = router;
