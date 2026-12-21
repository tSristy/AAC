const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const str = (len = 255) => ({ type: DataTypes.STRING(len), allowNull: true });
const txt = () => ({ type: DataTypes.TEXT, allowNull: true });
const longTxt = () => ({ type: DataTypes.TEXT('medium'), allowNull: true });
const bool = (def) => ({ type: DataTypes.BOOLEAN, allowNull: false, defaultValue: def });
const order = () => ({ type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 });

/* ── Admin ────────────────────────────────────────────── */
const Admin = sequelize.define('Admin', {
    username: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    name: str(120),
    passwordHash: { type: DataTypes.STRING(100), allowNull: false },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'admins' });

/* ── Homepage banner slides ───────────────────────────── */
const Banner = sequelize.define('Banner', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    subtitle: str(300),
    image: { type: DataTypes.STRING(500), allowNull: false },
    video: str(500), // optional uploaded video (mp4/webm); plays muted + autoplay instead of the image
    buttonText: str(60),
    buttonLink: str(300),
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'banners' });

/* ── Section images (Electric, Who We Are, About banner) ── */
const SectionImage = sequelize.define('SectionImage', {
    section: { type: DataTypes.ENUM('electric', 'whoWeAre', 'aboutBanner'), allowNull: false },
    title: str(200),
    image: { type: DataTypes.STRING(500), allowNull: false },
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'section_images' });

/* ── Products ─────────────────────────────────────────── */
const Product = sequelize.define('Product', {
    name: { type: DataTypes.STRING(150), allowNull: false },
    slug: { type: DataTypes.STRING(170), allowNull: false, unique: true },
    // Custom page path for products with their own designed page (e.g. /aac-blocks).
    // Leave empty to use the standard product page at /products/<slug>.
    path: str(200),
    tagline: str(300),
    description: txt(),
    suitableFor: str(300),
    sizes: str(300),
    image: str(500), // main image on the product page
    cardImage: str(500), // homepage product strip
    cardHoverImage: str(500), // homepage product strip – on hover
    menuImage: str(500), // Products dropdown in the header
    showOnHome: bool(true),
    showInMenu: bool(true),
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'products' });

const ProductFeature = sequelize.define('ProductFeature', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: txt(),
    icon: str(500),
    sortOrder: order(),
}, { tableName: 'product_features' });

Product.hasMany(ProductFeature, { as: 'features', foreignKey: 'productId', onDelete: 'CASCADE' });
ProductFeature.belongsTo(Product, { foreignKey: 'productId' });

/* ── Technical specifications: one row per product parameter ── */
const TechSpec = sequelize.define('TechSpec', {
    param: { type: DataTypes.STRING(200), allowNull: false },
    value: { type: DataTypes.STRING(300), allowNull: false },
    sortOrder: order(),
}, { tableName: 'tech_specs' });

Product.hasMany(TechSpec, { as: 'specs', foreignKey: 'productId', onDelete: 'CASCADE' });
TechSpec.belongsTo(Product, { as: 'product', foreignKey: 'productId' });

/* ── Testimonials ─────────────────────────────────────── */
const Testimonial = sequelize.define('Testimonial', {
    name: { type: DataTypes.STRING(120), allowNull: false },
    position: str(200),
    message: { type: DataTypes.TEXT, allowNull: false },
    photo: str(500),
    showOnHome: bool(true),
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'testimonials' });

/* ── Test reports (PDF) ───────────────────────────────── */
const TestReport = sequelize.define('TestReport', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    lab: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'BUET' }, // BUET / BCSIR / MIST / …
    labDepartment: str(200),
    standard: str(150),
    productName: str(150),
    file: { type: DataTypes.STRING(500), allowNull: false },
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'test_reports' });

/* Product catalogues: PDF + cover image, shown on the Catalogue page */
const Catalogue = sequelize.define('Catalogue', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    productName: str(150),
    description: txt(),
    cover: str(500),
    file: { type: DataTypes.STRING(500), allowNull: false },
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'catalogues' });

/* ── News, events & articles ──────────────────────────── */
const News = sequelize.define('News', {
    title: { type: DataTypes.STRING(250), allowNull: false },
    slug: { type: DataTypes.STRING(270), allowNull: false, unique: true },
    type: { type: DataTypes.ENUM('event', 'news', 'article'), allowNull: false, defaultValue: 'event' },
    dateText: str(60), // optional display text, e.g. "2026" or "12–14 March 2026"
    location: str(200),
    featuredImage: str(500),
    excerpt: str(500),
    content: longTxt(),
    publishedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    showOnHome: bool(true),
    isPublished: bool(true),
}, { tableName: 'news' });

/* ── Blog ─────────────────────────────────────────────── */
const Blog = sequelize.define('Blog', {
    title: { type: DataTypes.STRING(250), allowNull: false },
    slug: { type: DataTypes.STRING(270), allowNull: false, unique: true },
    excerpt: str(500),
    coverImage: str(500),
    content: longTxt(),
    category: str(80),
    author: str(120),
    metaDescription: str(300),
    publishedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    isPublished: bool(true),
}, { tableName: 'blogs' });

/* ── Clients (logo strip) ─────────────────────────────── */
const Client = sequelize.define('Client', {
    name: { type: DataTypes.STRING(150), allowNull: false },
    logo: { type: DataTypes.STRING(500), allowNull: false },
    website: str(300),
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'clients' });

/* ── FAQ ──────────────────────────────────────────────── */
const Faq = sequelize.define('Faq', {
    question: { type: DataTypes.STRING(400), allowNull: false },
    answer: { type: DataTypes.TEXT, allowNull: false },
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'faqs' });

// productId = null → "General" tab
Product.hasMany(Faq, { as: 'faqs', foreignKey: { name: 'productId', allowNull: true }, onDelete: 'SET NULL' });
Faq.belongsTo(Product, { as: 'product', foreignKey: { name: 'productId', allowNull: true } });

/* ── Careers ──────────────────────────────────────────── */
const Job = sequelize.define('Job', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
    department: str(120),
    location: str(150),
    employmentType: str(60), // Full-time, Part-time, Contract, Internship
    vacancies: { type: DataTypes.INTEGER, allowNull: true },
    salary: str(120),
    experience: str(120),
    deadline: { type: DataTypes.DATEONLY, allowNull: true },
    summary: str(500),
    description: longTxt(),
    applyLink: str(500), // external application link (Google Form, bdjobs, LinkedIn…)
    acceptingApplications: bool(true), // "Submit" option: on = the form is shown, off = remarks are shown instead
    applicationRemarks: txt(), // shown on the career page when applications are closed
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'jobs' });

/* ── Job applications (career form submissions) ───────── */
const JobApplication = sequelize.define('JobApplication', {
    jobId: { type: DataTypes.INTEGER, allowNull: true },
    jobTitle: str(200),
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false },
    phone: str(40),
    address: str(300),
    coverLetter: txt(),
    resume: { type: DataTypes.STRING(500), allowNull: false },
    ip: str(64),
    isRead: bool(false),
}, { tableName: 'job_applications', indexes: [{ fields: ['created_at'] }] });

/* ── Projects (Project page, grouped by category) ─────── */
const Project = sequelize.define('Project', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    category: { type: DataTypes.ENUM('government', 'industrial', 'developer', 'personal'), allowNull: false, defaultValue: 'developer' },
    location: str(200),
    clients: str(300),
    projectDate: { type: DataTypes.DATEONLY, allowNull: true },
    image: str(500),
    sortOrder: order(),
    isActive: bool(true),
}, { tableName: 'projects' });

/* ── Videos (YouTube, shown on the homepage gallery) ──── */
const Video = sequelize.define('Video', {
    title: { type: DataTypes.STRING(200), allowNull: false },
    youtubeUrl: { type: DataTypes.STRING(300), allowNull: false },
    description: str(300),
    isActive: bool(true),
}, { tableName: 'videos' });

/* ── Contact messages ─────────────────────────────────── */
const ContactMessage = sequelize.define('ContactMessage', {
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false },
    mobile: str(40),
    subject: str(80),
    message: { type: DataTypes.TEXT, allowNull: false },
    ip: str(64),
    userAgent: str(255),
    isRead: bool(false),
}, { tableName: 'contact_messages', indexes: [{ fields: ['is_read'] }, { fields: ['created_at'] }] });

module.exports = {
    sequelize,
    Admin,
    Banner,
    SectionImage,
    Product,
    ProductFeature,
    Testimonial,
    TestReport,
    Catalogue,
    News,
    Blog,
    Client,
    Faq,
    Job,
    JobApplication,
    Project,
    TechSpec,
    Video,
    ContactMessage,
};
