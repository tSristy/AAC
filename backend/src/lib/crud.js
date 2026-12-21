// Generic helpers shared by the admin CRUD routes:
//  coerce()    – whitelist + validate + clean an incoming body using the resource's field list
//  serialize() – turn a record into JSON with full upload URLs
const config = require('../config');
const { sanitizeHtml, toStored, toAbsolute } = require('./helpers');

class ValidationError extends Error {
    constructor(fields) {
        super('Please check the highlighted fields.');
        this.status = 400;
        this.expose = true;
        this.fields = fields;
    }
}

const LINK_KEY = /(link|website|path)$/i;
const SAFE_LINK = /^(https?:\/\/|\/|#|mailto:|tel:)/i;
const UPLOAD_OR_URL = /^(\/uploads\/|https?:\/\/)/i;
const uploadsPrefix = () => `${config.publicUrl}/uploads/`;

const relativizeHtml = (html) => (html ? html.split(uploadsPrefix()).join('/uploads/') : html);
const absolutizeHtml = (html) => (html ? html.replace(/(src|href)="\/uploads\//g, `$1="${config.publicUrl}/uploads/`) : html);

async function coerce(body, fields, { partial = false } = {}) {
    const out = {};
    const errors = {};

    for (const [key, def] of Object.entries(fields)) {
        if (!(key in body)) {
            if (!partial && def.required) errors[key] = 'This field is required.';
            continue;
        }
        let v = body[key];
        const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

        if (empty) {
            if (def.required) {
                errors[key] = 'This field is required.';
                continue;
            }
            // Dates that can't be empty (e.g. publish date) keep the model default instead of saving NULL
            if (def.type === 'datetime') continue;
            out[key] = def.type === 'bool' ? false : null;
            continue;
        }

        switch (def.type) {
            case 'string':
            case 'text': {
                v = String(v).trim();
                if (def.max && v.length > def.max) {
                    errors[key] = `Maximum ${def.max} characters.`;
                    break;
                }
                if (LINK_KEY.test(key) && !SAFE_LINK.test(v)) {
                    errors[key] = 'Use a full link (https://…) or a page path starting with /.';
                    break;
                }
                out[key] = v;
                break;
            }
            case 'html':
                out[key] = relativizeHtml(sanitizeHtml(String(v)));
                break;
            case 'image':
            case 'file': {
                v = toStored(String(v).trim());
                if (!UPLOAD_OR_URL.test(v)) {
                    errors[key] = 'Please upload a file.';
                    break;
                }
                out[key] = v;
                break;
            }
            case 'int': {
                const n = Number.parseInt(v, 10);
                if (Number.isNaN(n)) errors[key] = 'Enter a whole number.';
                else out[key] = n;
                break;
            }
            case 'bool':
                out[key] = v === true || v === 'true' || v === 1 || v === '1';
                break;
            case 'date': {
                const s = String(v).slice(0, 10);
                if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) errors[key] = 'Enter a valid date.';
                else out[key] = s;
                break;
            }
            case 'datetime': {
                const d = new Date(v);
                if (Number.isNaN(d.getTime())) errors[key] = 'Enter a valid date.';
                else out[key] = d;
                break;
            }
            case 'enum':
                if (!def.options.includes(v)) errors[key] = 'Choose one of the options.';
                else out[key] = v;
                break;
            case 'fk': {
                const id = Number.parseInt(v, 10);
                // eslint-disable-next-line no-await-in-loop
                if (Number.isNaN(id) || !(await def.model.count({ where: { id } }))) errors[key] = 'Not found.';
                else out[key] = id;
                break;
            }
            default:
                break;
        }
    }

    if (Object.keys(errors).length) throw new ValidationError(errors);
    return out;
}

// Deep-convert stored "/uploads/…" paths into full URLs for API responses.
function absolutize(value) {
    if (Array.isArray(value)) return value.map(absolutize);
    if (value instanceof Date) return value;
    if (value && typeof value === 'object') {
        const o = {};
        for (const [k, v] of Object.entries(value)) {
            o[k] = typeof v === 'string' && /<[a-z]/i.test(v) ? absolutizeHtml(v) : absolutize(v);
        }
        return o;
    }
    return toAbsolute(value);
}

const serialize = (record) => (record ? absolutize(typeof record.toJSON === 'function' ? record.toJSON() : record) : record);

module.exports = { coerce, serialize, ValidationError };
