import { Head, router } from '@inertiajs/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/assets';

type ScanState = 'idle' | 'starting' | 'scanning' | 'error';

export default function AssetScan() {
    const queryClient = useQueryClient();
    const scanner = useRef<Html5Qrcode | null>(null);
    const [state, setState] = useState<ScanState>('idle');
    const [message, setMessage] = useState<string | null>(null);
    const [manual, setManual] = useState('');

    const lookup = useMutation({
        mutationFn: async (code: string) => {
            const response = await fetch(
                `/assets/lookup?code=${encodeURIComponent(code)}`,
                { headers: { Accept: 'application/json' } },
            );

            if (!response.ok) {
                throw new Error(
                    'Kode aset tidak dikenal atau tidak dapat diakses.',
                );
            }

            return (await response.json()) as { url: string };
        },
        onSuccess: (result) => {
            setMessage(null);
            // The scan is proof the server moved on; drop cached lookups first.
            void queryClient.invalidateQueries();
            router.visit(result.url);
        },
        onError: (error) => {
            setMessage(error.message);
        },
    });

    const stop = async () => {
        await scanner.current?.stop().catch(() => undefined);
        scanner.current = null;
        setState('idle');
    };

    const start = async () => {
        setState('starting');
        setMessage(null);

        try {
            const instance = new Html5Qrcode('asset-qr-reader');
            scanner.current = instance;

            await instance.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: 240 },
                (decoded) => {
                    void (async () => {
                        await stop();
                        lookup.mutate(decoded);
                    })();
                },
                () => undefined,
            );

            setState('scanning');
        } catch {
            setState('error');
            setMessage(
                'Kamera tidak dapat dimulai. Buka halaman ini lewat HTTPS dan izinkan akses kamera.',
            );
        }
    };

    useEffect(() => {
        return () => {
            void scanner.current?.stop().catch(() => undefined);
        };
    }, []);

    const submitManual = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        lookup.mutate(manual.trim().toUpperCase());
    };

    return (
        <>
            <Head title="Scan QR aset" />

            <div className="mx-auto grid w-full max-w-[640px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Scan QR aset
                    </h1>
                    <p className="max-w-[60ch] text-[15px] leading-[22px] text-muted-foreground">
                        Arahkan kamera ke QR pada label aset. Hasil yang valid
                        membuka detail aset setelah pemeriksaan akses.
                    </p>
                </header>

                <section className="grid gap-3 rounded-2xl p-5 helpdesk-surface md:p-6">
                    <div
                        id="asset-qr-reader"
                        className="grid min-h-56 place-items-center overflow-hidden rounded-xl bg-muted text-sm text-muted-foreground"
                    >
                        {state !== 'scanning' && 'Kamera belum aktif'}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {state === 'scanning' ? (
                            <Button
                                type="button"
                                variant="secondary"
                                className="h-11 rounded-md px-4"
                                onClick={() => void stop()}
                            >
                                <CameraOff aria-hidden="true" />
                                Hentikan kamera
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                className="h-11 rounded-md px-4"
                                onClick={() => void start()}
                                disabled={state === 'starting'}
                            >
                                <Camera aria-hidden="true" />
                                {state === 'starting'
                                    ? 'Menyiapkan kamera…'
                                    : 'Aktifkan kamera'}
                            </Button>
                        )}
                    </div>

                    {message && (
                        <p
                            role="status"
                            className="text-sm leading-5 text-danger"
                        >
                            {message}
                        </p>
                    )}
                </section>

                <section className="grid gap-3 rounded-2xl p-5 helpdesk-surface md:p-6">
                    <h2 className="text-base leading-5 font-medium">
                        Masukkan kode manual
                    </h2>
                    <form
                        onSubmit={submitManual}
                        className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end"
                    >
                        <div className="grid gap-1">
                            <Label htmlFor="asset-code" className="sr-only">
                                Kode aset
                            </Label>
                            <Input
                                id="asset-code"
                                value={manual}
                                onChange={(event) =>
                                    setManual(event.target.value)
                                }
                                placeholder="AST-0001"
                                className="h-11 rounded-md font-mono text-sm"
                            />
                        </div>
                        <Button
                            type="submit"
                            className="h-11 rounded-md px-4"
                            disabled={manual.trim() === ''}
                        >
                            Buka aset
                        </Button>
                    </form>
                </section>
            </div>
        </>
    );
}

AssetScan.layout = {
    breadcrumbs: [
        { title: 'Inventaris', href: index() },
        { title: 'Scan QR', href: '/assets/scan' },
    ],
};
