'use client';
// Browser-side client for the CMS API (admin panel only).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
    constructor(message, status, fields) {
        super(message);
        this.status = status;
        this.fields = fields || {};
    }
}

async function request(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            method,
            credentials: 'include',
            headers: {
                'X-Requested-With': 'aac-admin',
                ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
                ...headers,
            },
            body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError('Cannot reach the server. Check your internet connection.', 0);
    }

    if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/api/auth/login')) {
        window.dispatchEvent(new CustomEvent('aac-admin:unauthorized'));
    }
    if (raw && res.ok) return res;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data.fields);
    return data;
}

export const api = {
    get: (path) => request(path),
    post: (path, body) => request(path, { method: 'POST', body }),
    put: (path, body) => request(path, { method: 'PUT', body }),
    del: (path) => request(path, { method: 'DELETE' }),
    raw: (path) => request(path, { raw: true }),

    upload(file, { kind = 'image', preset = 'large' } = {}) {
        const fd = new FormData();
        fd.append('file', file);
        return request(`/api/admin/upload?kind=${kind}&preset=${preset}`, { method: 'POST', body: fd });
    },

    async download(path, fallbackName) {
        const res = await request(path, { raw: true });
        const blob = await res.blob();
        const name = /filename="([^"]+)"/.exec(res.headers.get('content-disposition') || '')?.[1] || fallbackName;
        const url = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement('a'), { href: url, download: name });
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
};
