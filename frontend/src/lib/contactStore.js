// Stores Contact-form submissions on the server's disk, one JSON object per line.
//
// File: <CONTACT_STORAGE_DIR or ./data>/contact-submissions.jsonl
// The ./data folder is git-ignored and is NOT inside /public, so it is never
// served to visitors. Back it up with the rest of your server data.
import { appendFile, mkdir, readFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const STORAGE_DIR = process.env.CONTACT_STORAGE_DIR || path.join(process.cwd(), 'data');
const FILE = path.join(STORAGE_DIR, 'contact-submissions.jsonl');

export async function saveSubmission(entry) {
    await mkdir(STORAGE_DIR, { recursive: true });
    const record = { id: randomUUID(), createdAt: new Date().toISOString(), ...entry };
    await appendFile(FILE, JSON.stringify(record) + '\n', 'utf8');
    return record;
}

export async function readSubmissions() {
    try {
        const raw = await readFile(FILE, 'utf8');
        return raw
            .split('\n')
            .filter(Boolean)
            .map((line) => {
                try { return JSON.parse(line); } catch { return null; }
            })
            .filter(Boolean)
            .reverse(); // newest first
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
}

const csvCell = (v) => {
    let s = String(v ?? '');
    // Neutralise spreadsheet formula injection. Phone numbers like +880… are left alone.
    const isPhone = /^\+?[\d\s-]+$/.test(s);
    if (!isPhone && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
};

export function toCsv(rows) {
    const cols = ['createdAt', 'name', 'email', 'mobile', 'subject', 'message'];
    return [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n');
}
