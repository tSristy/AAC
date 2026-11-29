import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { readSubmissions, saveSubmission, toCsv } from '@/lib/contactStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUBJECTS = ['Product Inquiry', 'Technical Support', 'Other'];
const LIMITS = { name: 100, email: 150, mobile: 30, message: 3000 };

// Simple in-memory rate limit: 5 submissions per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function rateLimited(ip) {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 5000) hits.clear(); // keep memory bounded
    return recent.length > MAX_PER_WINDOW;
}

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// POST /api/contact — save a contact-form submission
export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    // Honeypot: real visitors never see or fill this field.
    if (body.website) {
        return NextResponse.json({ ok: true });
    }

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
    if (rateLimited(ip)) {
        return NextResponse.json({ error: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });
    }

    const entry = {
        name: clean(body.name, LIMITS.name),
        email: clean(body.email, LIMITS.email).toLowerCase(),
        mobile: clean(body.mobile, LIMITS.mobile),
        subject: SUBJECTS.includes(body.subject) ? body.subject : 'Other',
        message: clean(body.message, LIMITS.message),
    };

    const errors = {};
    if (!entry.name) errors.name = 'Please enter your name.';
    if (!EMAIL_RE.test(entry.email)) errors.email = 'Please enter a valid email address.';
    if (entry.mobile && !/^[+\d][\d\s-]{5,}$/.test(entry.mobile)) errors.mobile = 'Please enter a valid mobile number.';
    if (!entry.message) errors.message = 'Please enter a message.';
    if (Object.keys(errors).length) {
        return NextResponse.json({ error: 'Please check the highlighted fields.', fields: errors }, { status: 400 });
    }

    try {
        await saveSubmission({ ...entry, ip, userAgent: (request.headers.get('user-agent') || '').slice(0, 200) });
    } catch (err) {
        console.error('[contact] failed to save submission', err);
        return NextResponse.json({ error: 'Could not send your message. Please try again later.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
}

// GET /api/contact?format=csv|json — download stored submissions (admin only).
// Requires CONTACT_ADMIN_TOKEN to be set on the server; send it as
//   Authorization: Bearer <token>   or   ?token=<token>
export async function GET(request) {
    const expected = process.env.CONTACT_ADMIN_TOKEN;
    if (!expected) {
        return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    }

    const url = new URL(request.url);
    const provided = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || url.searchParams.get('token') || '';
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
        return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const rows = await readSubmissions();

    if (url.searchParams.get('format') === 'csv') {
        const date = new Date().toISOString().slice(0, 10);
        return new NextResponse('﻿' + toCsv(rows), {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="contact-submissions-${date}.csv"`,
                'Cache-Control': 'no-store',
            },
        });
    }

    return NextResponse.json({ count: rows.length, submissions: rows }, { headers: { 'Cache-Control': 'no-store' } });
}
