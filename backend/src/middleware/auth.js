const jwt = require('jsonwebtoken');
const config = require('../config');
const { Admin } = require('../models');

const COOKIE = 'aac_admin';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // stay signed in for 7 days

const cookieOptions = () => ({
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_MS,
});

function issueSession(res, admin) {
    // `v` changes when the password changes, which signs out old sessions.
    const token = jwt.sign({ sub: admin.id, v: admin.passwordHash.slice(-10) }, config.jwtSecret, { expiresIn: '7d' });
    res.cookie(COOKIE, token, cookieOptions());
}

function clearSession(res) {
    const { maxAge, ...opts } = cookieOptions();
    res.clearCookie(COOKIE, opts);
}

async function requireAdmin(req, res, next) {
    try {
        const header = req.headers.authorization || '';
        const token = req.cookies?.[COOKIE] || (header.startsWith('Bearer ') ? header.slice(7) : null);
        if (!token) return res.status(401).json({ error: 'Please sign in.' });

        const payload = jwt.verify(token, config.jwtSecret);
        const admin = await Admin.findByPk(payload.sub);
        if (!admin || admin.passwordHash.slice(-10) !== payload.v) {
            return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
        }
        req.admin = admin;
        return next();
    } catch {
        return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    }
}

// Blocks cross-site form posts: browsers can't send this custom header cross-origin
// without a CORS preflight, which only our own website passes.
function requireAjaxHeader(req, res, next) {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.get('x-requested-with') !== 'aac-admin') {
        return res.status(403).json({ error: 'Forbidden.' });
    }
    return next();
}

module.exports = { requireAdmin, requireAjaxHeader, issueSession, clearSession };
