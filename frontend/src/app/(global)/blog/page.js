import BlogClient from './BlogClient';
import { getBlogs } from '@/lib/cms';

export const metadata = { title: 'Blog | Great Wall AAC Blocks & Panels', description: 'Guides, tips and news on building with AAC.' };

export default async function BlogPage() {
    const posts = await getBlogs();
    return <BlogClient posts={posts} />;
}
