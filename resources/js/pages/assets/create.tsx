import { Head } from '@inertiajs/react';

import { AssetForm } from '@/components/asset-form';
import { index } from '@/routes/assets';
import type { AssetFormOptions } from '@/types/assets';

type Props = {
    options: AssetFormOptions;
};

export default function AssetCreate({ options }: Props) {
    return (
        <>
            <Head title="Tambah aset" />

            <div className="mx-auto grid w-full max-w-[880px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Tambah aset
                    </h1>
                    <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                        Catat identitas aset, pemegang, dan informasi
                        pembeliannya. Kode aset dipakai untuk QR dan pencarian.
                    </p>
                </header>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <AssetForm options={options} />
                </section>
            </div>
        </>
    );
}

AssetCreate.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
