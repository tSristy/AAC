// Small display helpers shared by public pages.

export function formatDisplayDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { ...opts, timeZone: 'Asia/Dhaka' });
}

// Initials avatar (SVG data URL) for people without a photo.
export function avatarFor(name = '') {
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#187b3d"/><text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Arial,sans-serif" font-size="40" fill="#fff">${initials}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
