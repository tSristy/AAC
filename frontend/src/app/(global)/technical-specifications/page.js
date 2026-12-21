import TechSpecsClient from './TechSpecsClient';
import { getSpecs } from '@/lib/cms';

export const metadata = { title: 'Technical Specifications | Great Wall AAC Blocks & Panels' };

export default async function TechnicalSpecificationsPage() {
    const items = await getSpecs();
    return <TechSpecsClient items={items || []} />;
}
