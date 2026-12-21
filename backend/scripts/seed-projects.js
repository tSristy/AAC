// One-time import of the original Projects page (the developer projects that were
// hard-coded before the CMS). Images are converted to WebP and stored in public/uploads.
// Projects with the same title and category are skipped, so it is safe to run again.
// Run: npm run db:projects   (run it on the PC where frontend/public/server/project exists)
const fs = require('fs');
const path = require('path');
const M = require('../src/models');
const { saveImage } = require('../src/lib/upload');

const SRC_DIR = path.join(__dirname, '..', '..', 'frontend', 'public', 'server', 'project');

const PROJECTS = [
    { title: 'Heaven Chayabathi', category: 'developer', location: 'Mohammadpur, Dhaka', file: 'p1.jpeg', sortOrder: 0 },
    { title: 'Dream View Real Estate', category: 'developer', location: 'Ati Bazar, Keraniganj, Dhaka', file: 'p3.jpeg', sortOrder: 1 },
    { title: 'PCL Center', category: 'developer', location: 'Ati Bhawal, Keraniganj, Dhaka', file: 'p2.jpeg', sortOrder: 2 },
];

async function main() {
    let added = 0;
    let skipped = 0;

    for (const p of PROJECTS) {
        const exists = await M.Project.findOne({ where: { title: p.title, category: p.category } });
        if (exists) {
            skipped += 1;
            continue;
        }

        const buffer = fs.readFileSync(path.join(SRC_DIR, p.file));
        const img = await saveImage({ buffer, mimetype: 'image/jpeg', size: buffer.length, originalname: p.file }, 'large');

        await M.Project.create({
            title: p.title,
            category: p.category,
            location: p.location,
            image: img.url,
            sortOrder: p.sortOrder,
            isActive: true,
        });
        added += 1;
        console.log(`Added: ${p.title}`);
    }

    console.log(`Done. Added ${added}, already present ${skipped}.`);
    await M.sequelize.close();
}

main().catch(async (err) => {
    console.error('Project import failed:', err.message);
    await M.sequelize.close();
    process.exit(1);
});
