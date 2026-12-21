import BlockFixAdhesiveClient from './BlockFixAdhesiveClient';
import { getProduct } from '@/lib/cms';

export const metadata = { title: 'Block-Fix Adhesive | Great Wall AAC Blocks & Panels' };

export default async function Page() {
    const product = await getProduct('block-fix-adhesive');
    const ok = product && !product.notFound;
    return (
        <BlockFixAdhesiveClient
            cmsFeatures={ok ? product.features : null}
            cmsFaqs={ok ? product.faqs : null}
            cmsSpecs={ok ? product.specs : null}
            productName={ok ? product.name : null}
            productImage={ok ? product.image : null}
        />
    );
}
