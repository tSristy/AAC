import CareerClient from './CareerClient';
import { getJobs } from '@/lib/cms';

export const metadata = { title: 'Career | Great Wall AAC Blocks & Panels' };

export default async function CareerPage() {
    const jobs = await getJobs();
    return <CareerClient jobs={jobs} />;
}
