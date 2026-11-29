// Called by the CMS API after the admin saves something, so the change shows on the
// website immediately instead of waiting for the 5-minute cache refresh.
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';

const ALLOWED_TAGS = new Set(['home', 'banners', 'products', 'menu', 'clients', 'testimonials', 'news', 'reports', 'blogs', 'faqs', 'jobs']);

function validSecret(provided) {
    const expected = process.env.REVALIDATE_SECRET || '';
    if (!expected || !provided) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request) {
    if (!validSecret(request.headers.get('x-revalidate-secret'))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json().catch(() => ({}));
    const tags = (Array.isArray(body.tags) ? body.tags : []).filter((t) => ALLOWED_TAGS.has(t));
    // expire: 0 → the next visitor gets fresh content straight away
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    return NextResponse.json({ revalidated: tags });
}
