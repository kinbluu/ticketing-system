import { Head, Link, router } from '@inertiajs/react';
import { Pencil, QrCode, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

import { AssetStatusBadge } from '@/components/asset-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { catalog, destroy, edit, index, qr, scan } from '@/routes/assets';
import { create as ticketCreate, show as ticketShow } from '@/routes/tickets';
import type { AssetDetail } from '@/types/assets';

type Props = {
    asset: AssetDetail;
    permissions: {
        update: boolean;
        delete: boolean;
        manageCatalog: boolean;
    };
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 text-muted-foreground';

export default function AssetShow({ asset, permissions }: Props) {
    const dateFormatter = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    const priceFormatter = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    });

    const formatDate = (value: string | null) =>
        value ? dateFormatter.format(new Date(value)) : '—';

    const details: Array<[string, string]> = [
        ['Kategori', asset.category],
        ['Lokasi', asset.location ?? 'Belum ditetapkan'],
        ['Pemegang', asset.holder ?? 'Belum ditetapkan'],
        [
            'Tanggal beli',
            asset.purchasedAt
                ? dateFormatter.format(new Date(asset.purchasedAt))
                : '—',
        ],
        [
            'Harga beli',
            asset.purchasePrice === null
                ? '—'
                : priceFormatter.format(asset.purchasePrice),
        ],
        ['Vendor', asset.vendor ?? '—'],
        ['Serial number', asset.serialNumber ?? '—'],
        [
            'Garansi sampai',
            asset.warrantyUntil
                ? dateFormatter.format(new Date(asset.warrantyUntil))
                : '—',
        ],
        ['Catatan', asset.notes ?? '—'],
    ];

    const remove = () => {
        router.delete(destroy(asset.code).url, { preserveScroll: true });
    };

    return (
        <>
            <Head title={`Aset ${asset.code}`} />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pb-1">
                    <div className="grid gap-2">
                        <p className="font-mono text-sm text-muted-foreground">
                            {asset.code}
                        </p>
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            {asset.name}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2">
                            <AssetStatusBadge value={asset.statusValue}>
                                {asset.status}
                            </AssetStatusBadge>
                            <span className="text-sm text-muted-foreground">
                                {asset.category}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {permissions.manageCatalog && (
                            <Button
                                variant="secondary"
                                className="h-11 rounded-md px-4 ring-1 ring-foreground/10 ring-inset"
                                asChild
                            >
                                <Link href={catalog()}>Katalog</Link>
                            </Button>
                        )}
                        <Button
                            variant="secondary"
                            className="h-11 rounded-md px-4 ring-1 ring-foreground/10 ring-inset"
                            asChild
                        >
                            <Link
                                href={ticketCreate({
                                    query: {
                                        asset_id: asset.id,
                                        ...(asset.locationId
                                            ? { location_id: asset.locationId }
                                            : {}),
                                    },
                                })}
                            >
                                Laporkan kerusakan
                            </Link>
                        </Button>
                        {permissions.update && (
                            <Button className="h-11 rounded-md px-4" asChild>
                                <Link href={edit(asset.code)}>
                                    <Pencil aria-hidden="true" />
                                    Edit aset
                                </Link>
                            </Button>
                        )}
                        {permissions.delete && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button
                                        variant="destructive"
                                        className="h-11 rounded-md px-4"
                                    >
                                        <Trash2 aria-hidden="true" />
                                        Hapus
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="rounded-2xl border-0 helpdesk-surface">
                                    <DialogTitle>Hapus aset ini?</DialogTitle>
                                    <DialogDescription>
                                        {asset.code} — {asset.name} akan dihapus
                                        beserta fotonya. Riwayat aset ikut
                                        terhapus.
                                    </DialogDescription>
                                    <DialogFooter className="gap-2">
                                        <DialogClose asChild>
                                            <Button variant="secondary">
                                                Batal
                                            </Button>
                                        </DialogClose>
                                        <Button
                                            variant="destructive"
                                            onClick={remove}
                                        >
                                            Hapus aset
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </header>

                <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                    <div className="grid gap-4">
                        <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                            <h2 className={cardHeading}>Informasi aset</h2>
                            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                                {details.map(([label, value]) => (
                                    <div key={label} className="grid gap-0.5">
                                        <dt className={fieldLabel}>{label}</dt>
                                        <dd className="text-sm leading-5 font-medium break-words">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>

                        <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                            <h2 className={cardHeading}>Riwayat aset</h2>
                            {asset.histories.length === 0 ? (
                                <p className="mt-3 text-sm leading-5 text-muted-foreground">
                                    Belum ada perubahan tercatat.
                                </p>
                            ) : (
                                <ol className="mt-3 grid gap-3">
                                    {asset.histories.map((entry) => (
                                        <li
                                            key={entry.id}
                                            className="grid gap-1 border-l-2 border-border pl-3"
                                        >
                                            <p className="text-sm leading-5">
                                                {entry.text}
                                            </p>
                                            <p className="text-sm leading-5 text-muted-foreground">
                                                {formatDate(entry.time)}
                                                {entry.actor
                                                    ? ` · ${entry.actor}`
                                                    : ''}
                                                {entry.ticket
                                                    ? ` · ${entry.ticket}`
                                                    : ''}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </section>
                    </div>

                    <div className="grid gap-4">
                        {asset.photoUrl && (
                            <section className="overflow-hidden rounded-2xl helpdesk-surface">
                                <img
                                    src={asset.photoUrl}
                                    alt={`Foto ${asset.name}`}
                                    className="aspect-[4/3] w-full object-cover"
                                />
                            </section>
                        )}

                        <section className="grid gap-3 rounded-2xl p-5 helpdesk-surface md:p-6">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className={cardHeading}>QR aset</h2>
                                <QrCode
                                    aria-hidden="true"
                                    className="size-5 text-muted-foreground"
                                />
                            </div>
                            <div className="grid justify-items-center gap-2 rounded-xl bg-white p-4">
                                <QRCodeSVG
                                    value={asset.code}
                                    size={148}
                                    level="M"
                                    marginSize={2}
                                />
                                <p className="font-mono text-sm text-black">
                                    {asset.code}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="secondary"
                                    className="h-10 rounded-md px-3"
                                    asChild
                                >
                                    <Link href={qr(asset.code)}>Cetak QR</Link>
                                </Button>
                                <Button
                                    variant="secondary"
                                    className="h-10 rounded-md px-3"
                                    asChild
                                >
                                    <Link href={scan()}>Scan QR</Link>
                                </Button>
                            </div>
                        </section>

                        <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                            <h2 className={cardHeading}>Tiket terkait</h2>
                            {asset.tickets.length === 0 ? (
                                <p className="mt-3 text-sm leading-5 text-muted-foreground">
                                    Belum ada tiket yang menautkan aset ini.
                                </p>
                            ) : (
                                <ul className="mt-3 grid gap-3">
                                    {asset.tickets.map((ticket) => (
                                        <li
                                            key={ticket.code}
                                            className="grid gap-0.5"
                                        >
                                            <Link
                                                href={ticketShow(ticket.code)}
                                                className="text-sm font-medium text-primary hover:underline"
                                            >
                                                {ticket.title}
                                            </Link>
                                            <p className="text-sm leading-5 text-muted-foreground">
                                                <span className="font-mono">
                                                    {ticket.code}
                                                </span>
                                                {' · '}
                                                {ticket.type}
                                                {' · '}
                                                {ticket.status}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        {asset.sourceTicket && (
                            <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                                <h2 className={cardHeading}>Asal pembelian</h2>
                                <p className="mt-2 text-sm leading-5 text-muted-foreground">
                                    Dikonversi dari{' '}
                                    <Link
                                        href={ticketShow(
                                            asset.sourceTicket.code,
                                        )}
                                        className="font-medium text-primary hover:underline"
                                    >
                                        {asset.sourceTicket.code}
                                    </Link>{' '}
                                    — {asset.sourceTicket.title}
                                </p>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

AssetShow.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
