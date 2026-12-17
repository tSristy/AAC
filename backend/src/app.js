const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config');

const app = express();
app.set('trust proxy', 1); // cPanel/Passenger and Cloudflare sit in front of Node
app.disable('x-powered-by');

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // let the website load uploaded images/PDFs
    contentSecurityPolicy: false, // JSON API – no HTML served
}));

// Uploaded files. On cPanel, Apache usually serves /public directly; this is the fallback.
app.use('/uploads', express.static(config.uploadDir, {
    maxAge: '365d', // file names are random, so they can be cached forever
    immutable: true,
    index: false,
    fallthrough: false,
    setHeaders(res, filePath) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        // Public files: same answer for every site, so caches (Cloudflare/LiteSpeed) can't serve a copy
        // without this header. Lets the website read PDFs to draw their preview thumbnails.
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (filePath.endsWith('.pdf')) res.setHeader('Content-Disposition', 'inline');
    },
}));

app.use(cors({
    origin(origin, cb) {
        // Allow same-origin / server-to-server requests (no Origin header) and the website(s).
        if (!origin || config.frontendUrls.includes(origin.replace(/\/$/, ''))) return cb(null, true);
        return cb(null, false);
    },
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-Requested-With', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    maxAge: 86400,
}));

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());



app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/public', require('./routes/public'));

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.name === 'SequelizeUniqueConstraintError') {
        const field = err.errors?.[0]?.path;
        return res.status(409).json({ error: 'This value is already used.', fields: field ? { [field]: 'Already used.' } : undefined });
    }
    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({ error: 'Please check the highlighted fields.', fields: Object.fromEntries(err.errors.map((e) => [e.path, e.message])) });
    }
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' });
    if (err.status === 404 && err.expose === undefined) return res.status(404).json({ error: 'Not found.' });

    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    return res.status(status).json({
        error: err.expose || status < 500 ? err.message : 'Something went wrong. Please try again.',
        fields: err.fields,
    });
});

module.exports = app;