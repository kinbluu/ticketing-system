import { Head } from '@inertiajs/react';

import { AssetForm } from '@/components/asset-form';
import { index, show } from '@/routes/assets';
import type { AssetEditValues, AssetFormOptions } from '@/types/assets';

type Props = {
    asset: AssetEditValues;
    options: AssetFormOptions;
};

export default function AssetEdit({ asset, options }: Props) {
    return (
        <>
            <Head title={`Edit ${asset.code}`} />

            <div className="mx-auto grid w-full max-w-[880px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <p className="font-mono text-sm text-muted-foreground">
                        {asset.code}
                    </p>
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Edit aset
                    </h1>
                    <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                        Perubahan pada nama, kategori, lokasi, pemegang, dan
                        catatan ikut dicatat di riwayat aset.
                    </p>
                </header>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <AssetForm options={options} asset={asset} />
                </section>
            </div>
        </>
    );
}

AssetEdit.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
