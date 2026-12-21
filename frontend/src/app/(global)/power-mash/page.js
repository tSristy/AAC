import PowerMashClient from './PowerMashClient';
import { getProduct } from '@/lib/cms';

export const metadata = { title: 'Power-Mash | Great Wall AAC Blocks & Panels' };

export default async function Page() {
    const product = await getProduct('power-mash');
    const ok = product && !product.notFound;
    return (
        <PowerMashClient
            cmsFeatures={ok ? product.features : null}
            cmsFaqs={ok ? product.faqs : null}
            cmsSpecs={ok ? product.specs : null}
            productName={ok ? product.name : null}
            productImage={ok ? product.image : null}
        />
    );
}
