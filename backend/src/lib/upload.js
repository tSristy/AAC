// File uploads.
//  • Images are converted to WebP, resized and stripped of camera metadata with sharp,
//    so a 12 MB phone photo is stored as ~150–300 KB.
//  • PDFs are checked (real PDF signature) and stored as-is.
// Files are written to <UPLOAD_DIR>/<year>/<month>/<random>.<ext> and the API returns
// a path like /uploads/2026/11/ab12cd.webp – only that path is saved in MySQL.
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');
const config = require('../config');

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // banner videos: keep them short and compressed
const MAX_RESUME_BYTES = 3 * 1024 * 1024; // career applications (website limit)

const VIDEO_MIME = { 'video/mp4': 'mp4', 'video/webm': 'webm' };
const RESUME_MIME = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};

// Longest side / width limits per use. Product shots and banners need more pixels than logos.
const PRESETS = {
    banner: { width: 1920, quality: 80 },
    large: { width: 1600, quality: 82 },
    medium: { width: 1000, quality: 82 },
    small: { width: 500, quality: 85 }, // logos, icons, avatars
};

const IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/tiff']);

// Keep files in memory only long enough to process them (max size enforced here).
const uploadMiddleware = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: Math.max(MAX_IMAGE_BYTES, MAX_PDF_BYTES, MAX_VIDEO_BYTES), files: 1 },
}).single('file');

class UploadError extends Error {
    constructor(message, status = 400) {
        super(message);
        this.status = status;
        this.expose = true;
    }
}

async function targetPath(ext) {
    const now = new Date();
    const rel = path.posix.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
    const dir = path.join(config.uploadDir, rel);
    await fs.mkdir(dir, { recursive: true });
    const name = `${crypto.randomBytes(9).toString('base64url')}.${ext}`;
    return { abs: path.join(dir, name), url: `/uploads/${rel}/${name}` };
}

async function saveImage(file, presetName = 'large') {
    if (!IMAGE_MIME.has(file.mimetype)) {
        throw new UploadError('Please upload a JPG, PNG, WebP, GIF or AVIF image.');
    }
    if (file.size > MAX_IMAGE_BYTES) {
        throw new UploadError('Image is too large (max 15 MB).');
    }
    const preset = PRESETS[presetName] || PRESETS.large;

    let pipeline;
    try {
        pipeline = sharp(file.buffer, { failOn: 'error', limitInputPixels: 120_000_000 }).rotate(); // honour EXIF orientation
        const meta = await pipeline.metadata();
        if (!meta.width) throw new Error('no width');
    } catch {
        throw new UploadError('This file could not be read as an image.');
    }

    const { abs, url } = await targetPath('webp');
    const info = await pipeline
        .resize({ width: preset.width, height: preset.width, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: preset.quality, effort: 5 })
        .toFile(abs);

    return { url, width: info.width, height: info.height, size: info.size, type: 'image/webp' };
}

async function savePdf(file) {
    if (file.size > MAX_PDF_BYTES) {
        throw new UploadError('PDF is too large (max 20 MB).');
    }
    if (file.buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
        throw new UploadError('Please upload a valid PDF file.');
    }
    const { abs, url } = await targetPath('pdf');
    await fs.writeFile(abs, file.buffer);
    return { url, size: file.size, type: 'application/pdf' };
}

// Videos are stored as-is (mp4/webm). The browser checks size too, but the server is the real gate.
async function saveVideo(file) {
    const ext = VIDEO_MIME[file.mimetype];
    if (!ext) throw new UploadError('Please upload an MP4 or WebM video.');
    if (file.size > MAX_VIDEO_BYTES) throw new UploadError('Video is too large (max 50 MB).');
    const { abs, url } = await targetPath(ext);
    await fs.writeFile(abs, file.buffer);
    return { url, size: file.size, type: file.mimetype };
}

// Career application resume: PDF, DOC or DOCX, max 3 MB.
async function saveResume(file) {
    const ext = RESUME_MIME[file.mimetype];
    if (!ext) throw new UploadError('Please upload your resume as PDF, DOC or DOCX.');
    if (file.size > MAX_RESUME_BYTES) throw new UploadError('Resume is too large (max 3 MB).');
    if (ext === 'pdf' && file.buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
        throw new UploadError('Please upload a valid PDF file.');
    }
    const { abs, url } = await targetPath(ext);
    await fs.writeFile(abs, file.buffer);
    return { url, size: file.size, type: file.mimetype };
}

module.exports = { uploadMiddleware, saveImage, savePdf, saveVideo, saveResume, UploadError, PRESETS };
