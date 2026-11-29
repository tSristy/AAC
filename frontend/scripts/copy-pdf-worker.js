// Copies the PDF.js worker into /public so report previews can load it.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
const dest = path.join(__dirname, '..', 'public', 'pdf.worker.min.mjs');
try {
    fs.copyFileSync(src, dest);
} catch (err) {
    console.warn('[pdf-worker] could not copy worker:', err.message);
}
