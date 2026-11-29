import AacBlocksClient from './AacBlocksClient';
import { getProduct } from '@/lib/cms';

export const metadata = { title: 'AAC Blocks | Great Wall AAC Blocks & Panels' };

export default async function Page() {
    const product = await getProduct('aac-blocks');
    const ok = product && !product.notFound;
    return (
        <AacBlocksClient
            cmsFeatures={ok ? product.features : null}
            cmsFaqs={ok ? product.faqs : null}
            productName={ok ? product.name : null}
        />
    );
}
