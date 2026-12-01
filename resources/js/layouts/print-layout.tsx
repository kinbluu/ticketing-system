import type { ReactNode } from 'react';

/**
 * Halaman cetak: tanpa sidebar dan header agar QR tercetak bersih.
 */
export default function PrintLayout({ children }: { children: ReactNode }) {
    return <div className="min-h-svh bg-white text-black">{children}</div>;
}
