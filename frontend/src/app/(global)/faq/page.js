import FaqClient from './FaqClient';
import { getFaqGroups } from '@/lib/cms';

export const metadata = { title: 'FAQ | Great Wall AAC Blocks & Panels' };

export default async function FAQPage() {
    const groups = await getFaqGroups();
    return <FaqClient groups={groups} />;
}
