require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const path = require('path');

const list = (v) => (v || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
const isProd = process.env.NODE_ENV === 'production';

const config = {
    isProd,
    port: Number(process.env.PORT) || 4000,
    publicUrl: (process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 4000}`).replace(/\/$/, ''),
    frontendUrls: list(process.env.FRONTEND_URL || 'http://localhost:3000'),
    db: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        name: process.env.DB_NAME || 'aac_cms',
        user: process.env.DB_USER || 'root',
        pass: process.env.DB_PASS || '',
    },
    jwtSecret: process.env.JWT_SECRET || '',
    revalidateSecret: process.env.REVALIDATE_SECRET || '',
    uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '..', 'public', 'uploads'),
    // Every career application is emailed here (one email per application, with the resume attached)
    careerEmail: process.env.CAREER_EMAIL || 'rathindra.mkt@greatwallceramic.net',
    admin: {
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'admin@12345',
    },
};

if (!config.jwtSecret || config.jwtSecret.length < 32) {
    if (isProd) {
        throw new Error('JWT_SECRET must be set to a random string of at least 32 characters.');
    }
    config.jwtSecret = 'dev-only-insecure-secret-change-me-0123456789abcdef';
    console.warn('[config] JWT_SECRET not set — using an insecure development secret.');
}

module.exports = config;
