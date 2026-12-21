const express = require('express');
const { Op, fn, col, literal } = require('sequelize');
const ExcelJS = require('exceljs');
const resources = require('../resources');
const M = require('../models');
const { requireAdmin, requireAjaxHeader } = require('../middleware/auth');
const { uploadMiddleware, saveImage, savePdf, saveVideo, UploadError, PRESETS } = require('../lib/upload');
const { coerce, serialize } = require('../lib/crud');
const { uniqueSlug, revalidate } = require('../lib/helpers');

const router = express.Router();
router.use(requireAjaxHeader, requireAdmin);

const notFound = (res) => res.status(404).json({ error: 'Not found.' });

function getResource(req, res) {
    const r = resources[req.params.resource];
    if (!r) {
        notFound(res);
        return null;
    }
    return r;
}

/* ── Upload ───────────────────────────────────────────── */
router.post('/upload', (req, res, next) => {
    uploadMiddleware(req, res, async (err) => {
        try {
            if (err) {
                const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large.' : 'Upload failed.';
                throw new UploadError(msg);
            }
            if (!req.file) throw new UploadError('Choose a file to upload.');
            const kind = ['pdf', 'video'].includes(req.query.kind) ? req.query.kind : 'image';
            const preset = PRESETS[req.query.preset] ? req.query.preset : 'large';
            const saved = kind === 'pdf' ? await savePdf(req.file)
                : kind === 'video' ? await saveVideo(req.file)
                    : await saveImage(req.file, preset);
            res.status(201).json(serialize(saved));
        } catch (e) {
            next(e);
        }
    });
});

/* ── Dashboard ────────────────────────────────────────── */
router.get('/dashboard', async (req, res) => {
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - 13);

    const [products, blogs, news, reports, testimonials, clients, faqs, openJobs, unread, totalMessages, perDay, recentMessages, recentContent] =
        await Promise.all([
            M.Product.count({ where: { isActive: true } }),
            M.Blog.count({ where: { isPublished: true } }),
            M.News.count({ where: { isPublished: true } }),
            M.TestReport.count({ where: { isActive: true } }),
            M.Testimonial.count({ where: { isActive: true } }),
            M.Client.count({ where: { isActive: true } }),
            M.Faq.count({ where: { isActive: true } }),
            M.Job.count({ where: { isActive: true, acceptingApplications: true } }),
            M.ContactMessage.count({ where: { isRead: false } }),
            M.ContactMessage.count(),
            M.ContactMessage.findAll({
                attributes: [[fn('DATE', col('created_at')), 'day'], [fn('COUNT', literal('*')), 'count']],
                where: { createdAt: { [Op.gte]: since } },
                group: [fn('DATE', col('created_at'))],
                raw: true,
            }),
            M.ContactMessage.findAll({ order: [['createdAt', 'DESC']], limit: 6 }),
            Promise.all([
                M.Blog.findAll({ attributes: ['id', 'title', 'coverImage', 'publishedAt', 'isPublished'], order: [['updatedAt', 'DESC']], limit: 4 }),
                M.News.findAll({ attributes: ['id', 'title', 'featuredImage', 'publishedAt', 'isPublished'], order: [['updatedAt', 'DESC']], limit: 4 }),
            ]),
        ]);

    // Fill every one of the last 14 days, including days with no messages.
    const counts = Object.fromEntries(perDay.map((r) => [String(r.day).slice(0, 10), Number(r.count)]));
    const messagesByDay = [];
    for (let i = 0; i < 14; i++) {
        const d = new Date(since);
        d.setDate(since.getDate() + i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        messagesByDay.push({ day: key, count: counts[key] || 0 });
    }

    const [recentBlogs, recentNews] = recentContent;
    res.json(serialize({
        stats: { products, blogs, news, reports, testimonials, clients, faqs, openJobs, unread, totalMessages },
        messagesByDay,
        recentMessages: recentMessages.map((m) => m.toJSON()),
        recentBlogs: recentBlogs.map((m) => m.toJSON()),
        recentNews: recentNews.map((m) => m.toJSON()),
    }));
});

/* ── Contact messages: Excel export & mark read ───────── */
router.get('/messages/export', async (req, res) => {
    const where = {};
    if (req.query.isRead === 'true') where.isRead = true;
    if (req.query.isRead === 'false') where.isRead = false;
    const rows = await M.ContactMessage.findAll({ where, order: [['createdAt', 'DESC']] });

    const wb = new ExcelJS.Workbook();
    wb.creator = 'Great Wall AAC Admin';
    const ws = wb.addWorksheet('Contact Messages', { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = [
        { header: 'Date', key: 'createdAt', width: 20, style: { numFmt: 'dd-mmm-yyyy hh:mm' } },
        { header: 'Name', key: 'name', width: 24 },
        { header: 'Email', key: 'email', width: 30 },
        { header: 'Mobile', key: 'mobile', width: 18 },
        { header: 'Subject', key: 'subject', width: 18 },
        { header: 'Message', key: 'message', width: 70, style: { alignment: { wrapText: true, vertical: 'top' } } },
        { header: 'Status', key: 'status', width: 10 },
    ];
    const header = ws.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF263B2F' } };
    header.alignment = { vertical: 'middle' };
    header.height = 22;

    // Prefix values that a spreadsheet would treat as a formula.
    const safe = (v) => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) && !/^\+?[\d\s-]+$/.test(v) ? `'${v}` : v);
    for (const r of rows) {
        ws.addRow({
            createdAt: r.createdAt,
            name: safe(r.name),
            email: safe(r.email),
            mobile: safe(r.mobile || ''),
            subject: safe(r.subject || ''),
            message: safe(r.message),
            status: r.isRead ? 'Read' : 'New',
        });
    }
    ws.autoFilter = { from: 'A1', to: 'G1' };

    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="contact-messages-${date}.xlsx"`);
    res.setHeader('Cache-Control', 'no-store');
    await wb.xlsx.write(res);
    res.end();
});

router.post('/messages/mark-read', async (req, res) => {
    const { ids, all, isRead = true } = req.body || {};
    const where = all ? {} : { id: (Array.isArray(ids) ? ids : []).map(Number).filter(Boolean) };
    const [count] = await M.ContactMessage.update({ isRead: Boolean(isRead) }, { where });
    res.json({ updated: count });
});

/* ── Options for dropdowns (e.g. FAQ → product) ───────── */
router.get('/options/products', async (req, res) => {
    const items = await M.Product.findAll({ attributes: ['id', 'name', 'slug'], order: [['sortOrder', 'ASC'], ['id', 'ASC']] });
    res.json({ items });
});

router.get('/options/:resource/:field', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    const field = req.params.field;
    if (!r.fields[field] || r.fields[field].type !== 'string') return notFound(res);
    const rows = await r.model.findAll({ attributes: [[fn('DISTINCT', col(r.model.getAttributes()[field].field)), 'v']], raw: true });
    res.json({ items: rows.map((x) => x.v).filter(Boolean).sort() });
});

/* ── Generic CRUD ─────────────────────────────────────── */
async function writeChildren(r, parent, body, transaction) {
    if (!r.children) return;
    for (const [key, child] of Object.entries(r.children)) {
        if (!Array.isArray(body[key])) continue;
        const rows = [];
        for (const [i, item] of body[key].entries()) {
            // eslint-disable-next-line no-await-in-loop
            const clean = await coerce(item || {}, child.fields).catch((e) => {
                // Report child errors as e.g. features.2.title
                if (e.fields) e.fields = Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [`${key}.${i}.${k}`, v]));
                throw e;
            });
            rows.push({ ...clean, sortOrder: clean.sortOrder ?? i, [child.fk]: parent.id });
        }
        await child.model.destroy({ where: { [child.fk]: parent.id }, transaction });
        if (rows.length) await child.model.bulkCreate(rows, { transaction });
    }
}

function childIncludes(r) {
    return r.children ? Object.values(r.children).map((c) => ({ model: c.model, as: c.as })) : [];
}

function childOrder(r) {
    return r.children ? Object.values(r.children).flatMap((c) => c.order.map(([f, d]) => [{ model: c.model, as: c.as }, f, d])) : [];
}

router.get('/:resource', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(200, Math.max(1, Number.parseInt(req.query.pageSize, 10) || 25));
    const where = {};

    const q = String(req.query.q || '').trim();
    if (q && r.search?.length) {
        where[Op.or] = r.search.map((f) => ({ [f]: { [Op.like]: `%${q.replace(/[%_\\]/g, '\\$&')}%` } }));
    }
    for (const f of r.filters || []) {
        const v = req.query[f];
        if (v === undefined || v === '') continue;
        if (v === 'true' || v === 'false') where[f] = v === 'true';
        else if (v === 'null') where[f] = null;
        else where[f] = v;
    }

    const { rows, count } = await r.model.findAndCountAll({
        where,
        include: r.include,
        order: r.order,
        limit: pageSize,
        offset: (page - 1) * pageSize,
        distinct: true,
    });
    res.json({ items: rows.map(serialize), total: count, page, pageSize });
});

router.get('/:resource/:id', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    const record = await r.model.findByPk(req.params.id, { include: [...(r.include || []), ...childIncludes(r)], order: childOrder(r) });
    if (!record) return notFound(res);
    res.json(serialize(record));
});

router.post('/:resource', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    if (r.readOnly) return res.status(405).json({ error: 'This section is read-only.' });

    const data = await coerce(req.body || {}, r.fields);
    if (r.slugFrom) data.slug = await uniqueSlug(r.model, data.slug || data[r.slugFrom]);

    const record = await M.sequelize.transaction(async (transaction) => {
        const created = await r.model.create(data, { transaction });
        await writeChildren(r, created, req.body || {}, transaction);
        return created;
    });
    revalidate(r.tags);
    const fresh = await r.model.findByPk(record.id, { include: [...(r.include || []), ...childIncludes(r)], order: childOrder(r) });
    res.status(201).json(serialize(fresh));
});

router.put('/:resource/reorder', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    if (!r.fields.sortOrder) return res.status(400).json({ error: 'This section cannot be reordered.' });
    const ids = (Array.isArray(req.body?.ids) ? req.body.ids : []).map(Number).filter(Boolean);
    await M.sequelize.transaction(async (transaction) => {
        for (const [i, id] of ids.entries()) {
            // eslint-disable-next-line no-await-in-loop
            await r.model.update({ sortOrder: i }, { where: { id }, transaction });
        }
    });
    revalidate(r.tags);
    res.json({ ok: true });
});

router.put('/:resource/:id', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    const record = await r.model.findByPk(req.params.id);
    if (!record) return notFound(res);

    const data = await coerce(req.body || {}, r.fields, { partial: true });
    if (r.slugFrom && ('slug' in data || r.slugFrom in data)) {
        data.slug = await uniqueSlug(r.model, data.slug || record.slug || data[r.slugFrom], record.id);
    }

    await M.sequelize.transaction(async (transaction) => {
        await record.update(data, { transaction });
        if (!r.readOnly) await writeChildren(r, record, req.body || {}, transaction);
    });
    revalidate(r.tags);
    const fresh = await r.model.findByPk(record.id, { include: [...(r.include || []), ...childIncludes(r)], order: childOrder(r) });
    res.json(serialize(fresh));
});

router.delete('/:resource/:id', async (req, res) => {
    const r = getResource(req, res);
    if (!r) return;
    const record = await r.model.findByPk(req.params.id);
    if (!record) return notFound(res);
    await record.destroy();
    revalidate(r.tags);
    res.json({ ok: true });
});

module.exports = router;
