import { Head, Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { Button } from '@/components/ui/button';
import { show } from '@/routes/assets';

type Props = {
    asset: {
        code: string;
        name: string;
        location: string | null;
    };
};

export default function AssetQr({ asset }: Props) {
    return (
        <>
            <Head title={`QR ${asset.code}`} />

            <div className="mx-auto grid w-full max-w-[420px] justify-items-center gap-4 p-6 print:p-0">
                <div className="grid w-full justify-items-center gap-3 rounded-2xl border border-black/10 p-6 print:border-0">
                    <p className="font-mono text-sm tracking-wide">
                        {asset.code}
                    </p>
                    <QRCodeSVG
                        value={asset.code}
                        size={220}
                        level="M"
                        marginSize={2}
                    />
                    <div className="grid justify-items-center gap-0.5 text-center">
                        <p className="text-base font-medium">{asset.name}</p>
                        {asset.location && (
                            <p className="text-sm text-black/60">
                                {asset.location}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
                    <Button
                        type="button"
                        className="h-11 rounded-md px-4"
                        onClick={() => window.print()}
                    >
                        <Printer aria-hidden="true" />
                        Cetak QR
                    </Button>
                    <Button
                        variant="secondary"
                        className="h-11 rounded-md px-4"
                        asChild
                    >
                        <Link href={show(asset.code)}>Kembali ke aset</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
