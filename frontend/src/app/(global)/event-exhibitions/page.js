import EventsClient from './EventsClient';
import { getNewsList } from '@/lib/cms';

export const metadata = { title: 'Event & Exhibitions | Great Wall AAC Blocks & Panels' };

export default async function EventExhibitionsPage() {
    const items = await getNewsList();
    return <EventsClient items={items} />;
}
