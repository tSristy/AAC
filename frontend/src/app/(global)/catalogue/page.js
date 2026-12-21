import CatalogueClient from './CatalogueClient';
import { getCatalogues } from '@/lib/cms';

export const metadata = {
    title: 'Catalogues | Great Wall AAC Blocks & Panels',
    description: 'Download product catalogues for Great Wall AAC blocks, panels and adhesives.',
};

export default async function CataloguePage() {
    const items = await getCatalogues();
    return <CatalogueClient items={items ?? []} />;
}
