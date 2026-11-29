import TestimonialsClient from './TestimonialsClient';
import { getTestimonials } from '@/lib/cms';

export const metadata = { title: 'Testimonials | Great Wall AAC Blocks & Panels' };

export default async function TestimonialPage() {
    const items = await getTestimonials();
    return <TestimonialsClient items={items || []} />;
}
