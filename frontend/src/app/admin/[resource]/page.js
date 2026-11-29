'use client';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { RESOURCES } from '@/admin/config';
import ResourcePage from '@/admin/components/ResourcePage';

export default function AdminResourcePage({ params }) {
    const { resource } = use(params);
    const config = RESOURCES[resource];
    if (!config) notFound();
    // key: reset all state when switching sections
    return <ResourcePage key={resource} resourceKey={resource} config={config} />;
}
