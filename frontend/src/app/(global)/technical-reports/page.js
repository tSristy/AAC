import ReportsClient from './ReportsClient';
import { getReports } from '@/lib/cms';

export const metadata = { title: 'Technical Reports | Great Wall AAC Blocks & Panels', description: 'Independent laboratory test reports from BUET, BCSIR and MIST.' };

export default async function ReportsPage() {
    const items = await getReports();
    return <ReportsClient items={items} />;
}
