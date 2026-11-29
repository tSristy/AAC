import { notFound } from 'next/navigation';
import { getBlog, getBlogs } from '@/lib/cms';
import { BLOG_POSTS, getPost, blocksToHtml } from '@/data/blogs';
import { formatDisplayDate } from '@/lib/format';
import ArticleView from '@/components/ui/ArticleView';

// Blog post from the CMS; falls back to the built-in starter posts if the CMS is unavailable.
async function loadPost(slug) {
    const post = await getBlog(slug);
    if (post?.notFound) return null;
    if (post) return { ...post, image: post.coverImage, date: post.publishedAt, html: post.content };
    const fallback = getPost(slug);
    return fallback ? { ...fallback, html: blocksToHtml(fallback.body) } : null;
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const post = await loadPost(slug);
    if (!post) return { title: 'Blog' };
    return {
        title: `${post.title} | Great Wall AAC Blog`,
        description: post.metaDescription || post.excerpt,
        openGraph: { title: post.title, description: post.metaDescription || post.excerpt, images: post.image ? [post.image] : undefined, type: 'article' },
    };
}

export default async function BlogPostPage({ params }) {
    const { slug } = await params;
    const [post, list] = await Promise.all([loadPost(slug), getBlogs()]);
    if (!post) notFound();
    const others = (list || BLOG_POSTS).filter((p) => p.slug !== slug).slice(0, 3);

    return (
        <ArticleView
            backHref="/blog"
            backLabel="All posts"
            eyebrow={post.category}
            title={post.title}
            meta={[formatDisplayDate(post.date), post.author].filter(Boolean).join(' · ')}
            image={post.image}
            imageFit="contain"
            html={post.html}
            related={others.map((p) => ({ slug: p.slug, title: p.title, eyebrow: p.category }))}
            relatedTitle="More from the blog"
            relatedHref="/blog"
        />
    );
}
