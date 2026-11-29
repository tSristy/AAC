import { Suspense } from 'react';
import AdminShell from '@/admin/components/AdminShell';

export const metadata = {
    title: 'Admin | Great Wall AAC',
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
    return (
        <Suspense fallback={null}>
            <AdminShell>{children}</AdminShell>
        </Suspense>
    );
}
