import AboutClient from './AboutClient';
import { getSectionImages } from '@/lib/cms';

export default async function Page() {
    // Banner photo comes from admin → Section images ("About page · Banner")
    const images = await getSectionImages();
    const heroImage = images?.find((s) => s.section === 'aboutBanner')?.image || null;
    return <AboutClient heroImage={heroImage} />;
}
