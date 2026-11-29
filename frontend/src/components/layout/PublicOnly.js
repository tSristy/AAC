'use client';
import { usePathname } from 'next/navigation';

// Hides the public header/footer/WhatsApp button on the admin panel and its login page.
export default function PublicOnly({ children }) {
    const pathname = usePathname() || '';
    if (pathname.startsWith('/admin') || pathname === '/login') return null;
    return children;
}
