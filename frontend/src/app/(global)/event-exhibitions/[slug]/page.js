import { notFound } from 'next/navigation';
import { getNewsItem, getNewsList } from '@/lib/cms';
import { formatDisplayDate } from '@/lib/format';
import ArticleView from '@/components/ui/ArticleView';

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const item = await getNewsItem(slug);
    if (!item || item.notFound) return { title: 'Event & Exhibitions' };
    return {
        title: `${item.title} | Great Wall AAC`,
        description: item.excerpt || undefined,
        openGraph: { title: item.title, description: item.excerpt || undefined, images: item.featuredImage ? [item.featuredImage] : undefined, type: 'article' },
    };
}

export default async function NewsDetailPage({ params }) {
    const { slug } = await params;
    const [item, all] = await Promise.all([getNewsItem(slug), getNewsList()]);
    if (!item || item.notFound) notFound();

    const date = item.dateText || formatDisplayDate(item.publishedAt);
    const meta = [date, item.location].filter(Boolean).join(' · ');
    // No body written yet → show the summary so the page is never empty
    const html = item.content || (item.excerpt ? `<p>${item.excerpt.replace(/</g, '&lt;')}</p>` : '');
    const related = (all || []).filter((n) => n.slug !== slug).slice(0, 3).map((n) => ({ slug: n.slug, title: n.title, eyebrow: n.type }));

    return (
        <ArticleView
            backHref="/event-exhibitions"
            backLabel="All events & news"
            eyebrow={item.type}
            title={item.title}
            meta={meta}
            image={item.featuredImage}
            html={html}
            justify
            related={related}
            relatedTitle="More events & news"
            relatedHref="/event-exhibitions"
        />
    );
}
