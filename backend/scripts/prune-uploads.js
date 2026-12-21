// Finds upload files (backend/public/uploads) that no database record points to.
//
//   node scripts/prune-uploads.js            -> dry run: prints the unused files, deletes nothing
//   node scripts/prune-uploads.js --delete   -> deletes the unused files listed above
//
// A file counts as "used" if its path (e.g. 2026/12/abc.webp) appears in ANY text column of
// ANY table, including inactive and draft records and HTML content. Back up the uploads
// folder before running with --delete.
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/models');

const UPLOADS = path.join(__dirname, '..', 'public', 'uploads');
const KEEP = new Set(['.gitkeep', '.htaccess']);
const DELETE = process.argv.includes('--delete');

function walk(dir, base = '') {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const rel = base ? `${base}/${entry.name}` : entry.name;
        if (entry.isDirectory()) out.push(...walk(path.join(dir, entry.name), rel));
        else if (!KEEP.has(entry.name)) out.push(rel);
    }
    return out;
}

(async () => {
    await sequelize.authenticate();
    const files = walk(UPLOADS);

    const used = new Set();
    const pattern = /uploads\/([^\s"'`<>()?#,;\\]+)/g;
    for (const model of Object.values(sequelize.models)) {
        const rows = await model.findAll({ raw: true });
        for (const row of rows) {
            const text = JSON.stringify(row);
            pattern.lastIndex = 0;
            let match;
            while ((match = pattern.exec(text))) used.add(decodeURIComponent(match[1]));
        }
    }

    const unused = files.filter((f) => !used.has(f));
    console.log(`Files on disk: ${files.length} | used by records: ${files.length - unused.length} | unused: ${unused.length}`);
    unused.forEach((f) => console.log('  ' + f));

    if (!DELETE) {
        console.log('\nDry run only. Nothing was deleted. Run with --delete to remove the files listed above.');
    } else {
        for (const f of unused) fs.unlinkSync(path.join(UPLOADS, f));
        console.log(`\nDeleted ${unused.length} file(s).`);
    }
    await sequelize.close();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
