import { notFound, redirect } from 'next/navigation';
import { getProduct } from '@/lib/cms';
import ProductTemplate from './ProductTemplate';

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const product = await getProduct(slug);
    if (!product || product.notFound) return { title: 'Product | Great Wall AAC' };
    return {
        title: `${product.name} | Great Wall AAC Blocks & Panels`,
        description: product.tagline || product.description?.slice(0, 160),
        openGraph: product.image ? { images: [product.image] } : undefined,
    };
}

export default async function ProductPage({ params }) {
    const { slug } = await params;
    const product = await getProduct(slug);
    if (!product || product.notFound) notFound();
    // Products with their own designed page (e.g. /aac-blocks) live there
    if (product.path && product.path !== `/products/${slug}`) redirect(product.path);
    return <ProductTemplate product={product} />;
}
