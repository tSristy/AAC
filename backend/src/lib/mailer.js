// Sends email through SMTP. Configure in backend/.env:
//   SMTP_HOST, SMTP_PORT (587), SMTP_SECURE (true/false), SMTP_USER, SMTP_PASS, MAIL_FROM
// If SMTP_HOST is not set, emails are skipped (and a warning is logged) – the record is still saved.
let transporter; // undefined = not created yet, null = SMTP not configured

function getTransport() {
    if (transporter !== undefined) return transporter;
    if (!process.env.SMTP_HOST) {
        transporter = null;
        return null;
    }
    // Loaded lazily so the API still starts if the package is missing.
    const nodemailer = require('nodemailer');
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined,
    });
    return transporter;
}

async function sendMail({ to, subject, text, replyTo, attachments }) {
    const t = getTransport();
    if (!t) {
        console.warn(`[mail] SMTP_HOST is not set – email "${subject}" to ${to} was not sent.`);
        return false;
    }
    await t.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        replyTo,
        subject,
        text,
        attachments,
    });
    return true;
}

module.exports = { sendMail };
