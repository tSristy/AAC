import ProjectsClient from './ProjectsClient';
import { getProjects } from '@/lib/cms';

export const metadata = { title: 'Projects | Great Wall AAC Blocks & Panels' };

export default async function ProjectPage() {
    const items = await getProjects();
    return <ProjectsClient items={items || []} />;
}
