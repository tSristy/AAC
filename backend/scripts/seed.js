// One-time import of the website's current content into the CMS, so the site looks the same on day one.
// Images are converted to WebP exactly like admin uploads; PDFs are copied.
//
//   npm run db:seed                       → imports only into EMPTY sections (safe to re-run)
//   npm run db:seed -- --force            → wipes the sections below first and re-imports
//
// FRONTEND_PUBLIC_DIR (optional) points at the website's /public folder (default: ../frontend/public).
const fs = require('fs/promises');
const path = require('path');
const config = require('../src/config');
const M = require('../src/models');
const { saveImage, savePdf } = require('../src/lib/upload');

const PUBLIC_DIR = path.resolve(process.env.FRONTEND_PUBLIC_DIR || path.join(__dirname, '..', '..', 'frontend', 'public'));
const force = process.argv.includes('--force');
const data = require('../seed-data/content.json');

const cache = new Map();
async function importFile(rel, preset = 'large') {
    if (!rel) return null;
    if (/^https?:\/\//.test(rel)) return rel; // external image – keep the link
    const key = `${rel}|${preset}`;
    if (cache.has(key)) return cache.get(key);
    const abs = path.join(PUBLIC_DIR, rel);
    const buffer = await fs.readFile(abs);
    const isPdf = rel.toLowerCase().endsWith('.pdf');
    const mimetype = isPdf ? 'application/pdf' : rel.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    const file = { buffer, size: buffer.length, mimetype };
    const saved = isPdf ? await savePdf(file) : await saveImage(file, preset);
    cache.set(key, saved.url);
    process.stdout.write('.');
    return saved.url;
}

async function section(name, Model, rows, build) {
    if (force) await Model.destroy({ where: {}, truncate: false });
    if ((await Model.count()) > 0) {
        console.log(`- ${name}: already has content, skipped`);
        return [];
    }
    const created = [];
    for (const [i, row] of rows.entries()) {
        // eslint-disable-next-line no-await-in-loop
        created.push(await build(row, i));
    }
    console.log(`\n✓ ${name}: ${created.length}`);
    return created;
}

(async () => {
    await M.sequelize.authenticate();
    await M.sequelize.sync();
    console.log(`Importing from ${PUBLIC_DIR} → ${config.uploadDir}`);

    await section('Banners', M.Banner, data.banners, async (b, i) => M.Banner.create({
        title: b.title, subtitle: b.subtitle, buttonText: b.buttonText, buttonLink: b.buttonLink, sortOrder: i,
        image: await importFile(b.image, 'banner'),
    }));

    if (force) await M.Faq.destroy({ where: {} });
    await section('Products', M.Product, data.products, async (p, i) => {
        const product = await M.Product.create({
            name: p.name, slug: p.slug, path: p.path, tagline: p.tagline, description: p.description, suitableFor: p.suitableFor, sortOrder: i,
            image: await importFile(p.image, 'large'),
            cardImage: await importFile(p.cardImage, 'large'),
            cardHoverImage: await importFile(p.cardHoverImage, 'large'),
            menuImage: await importFile(p.menuImage, 'medium'),
        });
        for (const f of p.features) {
            // eslint-disable-next-line no-await-in-loop
            await M.ProductFeature.create({ productId: product.id, title: f.title, description: f.description, sortOrder: f.sortOrder, icon: await importFile(f.icon, 'small') });
        }
        return product;
    });

    await section('Testimonials', M.Testimonial, data.testimonials, async (t, i) => M.Testimonial.create({ ...t, sortOrder: i }));

    await section('News & Events', M.News, data.news, async (n) => M.News.create({
        title: n.title, slug: n.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), type: n.type, dateText: n.dateText,
        location: n.location, publishedAt: n.publishedAt, featuredImage: await importFile(n.featuredImage, 'large'),
    }));

    await section('Clients', M.Client, data.clients, async (c, i) => M.Client.create({ name: c.name, sortOrder: i, logo: await importFile(c.logo, 'small') }));

    await section('Test Reports', M.TestReport, data.reports, async (r, i) => M.TestReport.create({ ...r, sortOrder: i, file: await importFile(r.file) }));

    const products = await M.Product.findAll({ attributes: ['id', 'slug'] });
    const productId = (slug) => products.find((p) => p.slug === slug)?.id ?? null;
    await section('FAQ', M.Faq, data.faqs, async (f) => M.Faq.create({ question: f.question, answer: f.answer, sortOrder: f.sortOrder, productId: productId(f.productSlug) }));

    await section('Blogs', M.Blog, data.blogs, async (b) => M.Blog.create({ ...b, coverImage: await importFile(b.coverImage, 'large') }));

    // Admin account (only if none exists yet)
    if ((await M.Admin.count()) === 0 && config.admin.password) {
        const bcrypt = require('bcryptjs');
        await M.Admin.create({ username: config.admin.username.toLowerCase(), name: 'Administrator', passwordHash: await bcrypt.hash(config.admin.password, 12) });
        console.log(`✓ Admin account "${config.admin.username}" created`);
    }

    console.log('\nDone.');
    process.exit(0);
})().catch((err) => {
    console.error('\n✗ Import failed:', err.message);
    process.exit(1);
});
