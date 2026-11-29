const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { Admin } = require('../models');
const { requireAdmin, requireAjaxHeader, issueSession, clearSession } = require('../middleware/auth');

const router = express.Router();
router.use(requireAjaxHeader);

// 10 wrong attempts per 15 minutes per IP, then wait.
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

// Real bcrypt hash used when the username doesn't exist, so response time doesn't reveal valid usernames.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const publicAdmin = (a) => ({ id: a.id, username: a.username, name: a.name, lastLoginAt: a.lastLoginAt });

router.post('/login', loginLimiter, async (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!username || !password) {
        return res.status(400).json({ error: 'Enter your username and password.' });
    }
    const admin = await Admin.findOne({ where: { username } });
    const ok = await bcrypt.compare(password, admin?.passwordHash || DUMMY_HASH);
    if (!admin || !ok) {
        return res.status(401).json({ error: 'Incorrect username or password.' });
    }
    const previousLogin = admin.lastLoginAt;
    admin.lastLoginAt = new Date();
    await admin.save();
    issueSession(res, admin);
    return res.json({ admin: { ...publicAdmin(admin), lastLoginAt: previousLogin } });
});

router.post('/logout', (req, res) => {
    clearSession(res);
    res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
    res.json({ admin: publicAdmin(req.admin) });
});

router.put('/account', requireAdmin, async (req, res) => {
    const { currentPassword = '', newPassword = '', name, username } = req.body || {};
    const admin = req.admin;

    if (!(await bcrypt.compare(String(currentPassword), admin.passwordHash))) {
        return res.status(400).json({ error: 'Current password is incorrect.', fields: { currentPassword: 'Incorrect password.' } });
    }
    if (username !== undefined) {
        const u = String(username).trim().toLowerCase();
        if (!/^[a-z0-9._-]{3,60}$/.test(u)) {
            return res.status(400).json({ error: 'Username must be 3–60 letters, numbers, dots, dashes or underscores.', fields: { username: 'Invalid username.' } });
        }
        admin.username = u;
    }
    if (name !== undefined) admin.name = String(name).trim().slice(0, 120) || null;
    if (newPassword) {
        if (String(newPassword).length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters.', fields: { newPassword: 'At least 8 characters.' } });
        }
        admin.passwordHash = await bcrypt.hash(String(newPassword), 12);
    }
    await admin.save();
    issueSession(res, admin); // refresh cookie (password change invalidates other sessions)
    return res.json({ admin: publicAdmin(admin) });
});

module.exports = router;
