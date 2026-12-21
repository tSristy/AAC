import AacPanelsClient from './AacPanelsClient';
import { getProduct } from '@/lib/cms';

export const metadata = { title: 'AAC Panels | Great Wall AAC Blocks & Panels' };

export default async function Page() {
    const product = await getProduct('aac-panels');
    const ok = product && !product.notFound;
    return (
        <AacPanelsClient
            cmsFeatures={ok ? product.features : null}
            cmsFaqs={ok ? product.faqs : null}
            cmsSpecs={ok ? product.specs : null}
            productName={ok ? product.name : null}
            productImage={ok ? product.image : null}
        />
    );
}
