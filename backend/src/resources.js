// Every CMS section is described here once. The generic admin CRUD routes use this to
// decide which fields can be written, how to clean them, what to search, and which
// website pages to refresh after a change.
//
// Field types: string | text | html | image | file | int | bool | date | datetime | enum | fk
const M = require('./models');

const resources = {
    sectionImages: {
        model: M.SectionImage,
        label: 'Section images',
        tags: ['sectionImages', 'home', 'about'],
        search: ['title'],
        order: [['id', 'ASC']],
        fields: {
            section: { type: 'enum', required: true, options: ['electric', 'whoWeAre', 'aboutBanner'] },
            title: { type: 'string', max: 200 },
            image: { type: 'image', required: true },
            isActive: { type: 'bool' },
        },
    },

    banners: {
        model: M.Banner,
        label: 'Banners',
        tags: ['banners', 'home'],
        search: ['title', 'subtitle'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        fields: {
            title: { type: 'string', required: true, max: 200 },
            subtitle: { type: 'string', max: 300 },
            image: { type: 'image', required: true },
            video: { type: 'file' }, // optional; upload an mp4/webm (plays muted + autoplay on the homepage)
            buttonText: { type: 'string', max: 60 },
            buttonLink: { type: 'string', max: 300 },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    products: {
        model: M.Product,
        label: 'Products',
        tags: ['products', 'home', 'menu', 'faqs'],
        search: ['name', 'tagline'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        slugFrom: 'name',
        fields: {
            name: { type: 'string', required: true, max: 150 },
            slug: { type: 'string', max: 170 },
            path: { type: 'string', max: 200 },
            tagline: { type: 'string', max: 300 },
            description: { type: 'text' },
            suitableFor: { type: 'string', max: 300 },
            sizes: { type: 'string', max: 300 },
            image: { type: 'image' },
            cardImage: { type: 'image' },
            cardHoverImage: { type: 'image' },
            menuImage: { type: 'image' },
            showOnHome: { type: 'bool' },
            showInMenu: { type: 'bool' },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
        children: {
            features: {
                model: M.ProductFeature,
                as: 'features',
                fk: 'productId',
                order: [['sortOrder', 'ASC'], ['id', 'ASC']],
                fields: {
                    title: { type: 'string', required: true, max: 200 },
                    description: { type: 'text' },
                    icon: { type: 'image' },
                    sortOrder: { type: 'int' },
                },
            },
            // Technical specifications, edited as a table inside the product form
            specs: {
                model: M.TechSpec,
                as: 'specs',
                fk: 'productId',
                order: [['sortOrder', 'ASC'], ['id', 'ASC']],
                fields: {
                    param: { type: 'string', required: true, max: 200 },
                    value: { type: 'string', required: true, max: 300 },
                    sortOrder: { type: 'int' },
                },
            },
        },
    },

    testimonials: {
        model: M.Testimonial,
        label: 'Testimonials',
        tags: ['testimonials', 'home'],
        search: ['name', 'position', 'message'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        // The homepage shows the 5 most recently added active testimonials; the page shows all of them.
        fields: {
            name: { type: 'string', required: true, max: 120 },
            position: { type: 'string', max: 200 },
            message: { type: 'text', required: true },
            photo: { type: 'image' },
            showOnHome: { type: 'bool' },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    reports: {
        model: M.TestReport,
        label: 'Test Reports',
        tags: ['reports'],
        search: ['title', 'standard', 'productName', 'lab'],
        filters: ['lab'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        fields: {
            title: { type: 'string', required: true, max: 200 },
            lab: { type: 'string', required: true, max: 60 },
            labDepartment: { type: 'string', max: 200 },
            standard: { type: 'string', max: 150 },
            productName: { type: 'string', max: 150 },
            file: { type: 'file', required: true },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    catalogues: {
        model: M.Catalogue,
        label: 'Catalogues',
        tags: ['catalogues'],
        search: ['title', 'productName'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        fields: {
            title: { type: 'string', required: true, max: 200 },
            productName: { type: 'string', max: 150 },
            description: { type: 'text' },
            cover: { type: 'image' },
            file: { type: 'file', required: true },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    news: {
        model: M.News,
        label: 'News & Events',
        tags: ['news', 'home'],
        search: ['title', 'location', 'excerpt'],
        filters: ['type'],
        order: [['publishedAt', 'DESC'], ['id', 'DESC']],
        slugFrom: 'title',
        fields: {
            title: { type: 'string', required: true, max: 250 },
            slug: { type: 'string', max: 270 },
            type: { type: 'enum', options: ['event', 'news', 'article'] },
            dateText: { type: 'string', max: 60 },
            location: { type: 'string', max: 200 },
            featuredImage: { type: 'image' },
            excerpt: { type: 'string', max: 500 },
            content: { type: 'html' },
            publishedAt: { type: 'datetime' },
            showOnHome: { type: 'bool' },
            isPublished: { type: 'bool' },
        },
    },

    blogs: {
        model: M.Blog,
        label: 'Blogs',
        tags: ['blogs'],
        search: ['title', 'excerpt', 'category'],
        filters: ['category'],
        order: [['publishedAt', 'DESC'], ['id', 'DESC']],
        slugFrom: 'title',
        fields: {
            title: { type: 'string', required: true, max: 250 },
            slug: { type: 'string', max: 270 },
            excerpt: { type: 'string', max: 500 },
            coverImage: { type: 'image' },
            content: { type: 'html' },
            category: { type: 'string', max: 80 },
            author: { type: 'string', max: 120 },
            metaDescription: { type: 'string', max: 300 },
            publishedAt: { type: 'datetime' },
            isPublished: { type: 'bool' },
        },
    },

    clients: {
        model: M.Client,
        label: 'Clients',
        tags: ['clients', 'home'],
        search: ['name'],
        order: [['sortOrder', 'ASC'], ['id', 'ASC']],
        fields: {
            name: { type: 'string', required: true, max: 150 },
            logo: { type: 'image', required: true },
            website: { type: 'string', max: 300 },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    faqs: {
        model: M.Faq,
        label: 'FAQ',
        tags: ['faqs'],
        search: ['question', 'answer'],
        filters: ['productId'],
        order: [['productId', 'ASC'], ['sortOrder', 'ASC'], ['id', 'ASC']],
        include: [{ model: M.Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
        fields: {
            question: { type: 'string', required: true, max: 400 },
            answer: { type: 'text', required: true },
            productId: { type: 'fk', model: M.Product },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    jobs: {
        model: M.Job,
        label: 'Careers',
        tags: ['jobs'],
        search: ['title', 'department', 'location'],
        order: [['sortOrder', 'ASC'], ['id', 'DESC']],
        slugFrom: 'title',
        fields: {
            title: { type: 'string', required: true, max: 200 },
            slug: { type: 'string', max: 220 },
            department: { type: 'string', max: 120 },
            location: { type: 'string', max: 150 },
            employmentType: { type: 'string', max: 60 },
            vacancies: { type: 'int' },
            salary: { type: 'string', max: 120 },
            experience: { type: 'string', max: 120 },
            deadline: { type: 'date' },
            summary: { type: 'string', max: 500 },
            description: { type: 'html' },
            applyLink: { type: 'string', max: 500 },
            acceptingApplications: { type: 'bool' }, // Submit option: on = show the form, off = show remarks
            applicationRemarks: { type: 'text' }, // displayed on the career page when applications are closed
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    // Career form submissions (written by the website). Read-only except for the "read" flag.
    jobApplications: {
        model: M.JobApplication,
        label: 'Job Applications',
        tags: [],
        search: ['name', 'email', 'phone', 'jobTitle'],
        filters: ['isRead'],
        order: [['createdAt', 'DESC']],
        readOnly: true,
        fields: {
            isRead: { type: 'bool' },
        },
    },

    projects: {
        model: M.Project,
        label: 'Projects',
        tags: ['projects'],
        search: ['title', 'location', 'clients'],
        filters: ['category'],
        order: [['sortOrder', 'ASC'], ['id', 'DESC']],
        fields: {
            title: { type: 'string', required: true, max: 200 },
            category: { type: 'enum', required: true, options: ['government', 'industrial', 'developer', 'personal'] },
            location: { type: 'string', max: 200 },
            clients: { type: 'string', max: 300 },
            projectDate: { type: 'date' },
            image: { type: 'image', required: true },
            sortOrder: { type: 'int' },
            isActive: { type: 'bool' },
        },
    },

    // Technical specifications: one row per product parameter, shown on that product's page
    techSpecs: {
        model: M.TechSpec,
        label: 'Technical Specs',
        tags: ['products', 'specs'],
        search: ['param', 'value'],
        filters: ['productId'],
        order: [['productId', 'ASC'], ['sortOrder', 'ASC'], ['id', 'ASC']],
        include: [{ model: M.Product, as: 'product', attributes: ['id', 'name', 'slug'] }],
        fields: {
            productId: { type: 'fk', model: M.Product, required: true },
            param: { type: 'string', required: true, max: 200 },
            value: { type: 'string', required: true, max: 300 },
            sortOrder: { type: 'int' },
        },
    },

    videos: {
        model: M.Video,
        label: 'Videos',
        tags: ['videos', 'home'],
        search: ['title', 'description'],
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        fields: {
            title: { type: 'string', required: true, max: 200 },
            youtubeUrl: { type: 'string', required: true, max: 300 },
            description: { type: 'string', max: 300 },
            isActive: { type: 'bool' },
        },
    },

    // Read-only from the admin (written by the website's contact form)
    messages: {
        model: M.ContactMessage,
        label: 'Contact Messages',
        tags: [],
        search: ['name', 'email', 'mobile', 'subject', 'message'],
        filters: ['isRead', 'subject'],
        order: [['createdAt', 'DESC']],
        readOnly: true,
        fields: {
            isRead: { type: 'bool' },
        },
    },
};

module.exports = resources;
