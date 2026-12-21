'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { RESOURCES } from '@/admin/config';
import ResourceEditor from '@/admin/components/ResourceEditor';

export default function EditRecordPage({ params }) {
    const { resource, id } = use(params);
    const config = RESOURCES[resource];
    if (!config) notFound();
    return <ResourceEditor key={`${resource}-${id}`} resourceKey={resource} config={config} id={id} />;
}
