'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { RESOURCES } from '@/admin/config';
import ResourceEditor from '@/admin/components/ResourceEditor';

export default function NewRecordPage({ params }) {
    const { resource } = use(params);
    const config = RESOURCES[resource];
    if (!config || config.readOnly) notFound();
    return <ResourceEditor key={`new-${resource}`} resourceKey={resource} config={config} />;
}
