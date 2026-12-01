import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { AssetStatusBadge } from '@/components/asset-badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { catalog, create, index, show } from '@/routes/assets';
import type {
    AssetFilterOptions,
    AssetFilters,
    AssetPagination,
    AssetRow,
} from '@/types/assets';

type Props = {
    assets: AssetRow[];
    filters: AssetFilters;
    sort: string;
    direction: 'asc' | 'desc';
    options: AssetFilterOptions;
    pagination: AssetPagination;
    permissions: { manage: boolean };
};

const secondaryControl =
    'h-11 rounded-md px-4 ring-1 ring-foreground/10 ring-inset';

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

function toQuery(
    filters: AssetFilters,
    sort: string,
    direction: 'asc' | 'desc',
): Record<string, string> {
    const query: Record<string, string> = {};

    for (const [key, value] of Object.entries(filters)) {
        if (value !== '') {
            query[key] = value;
        }
    }

    query.sort = sort;
    query.direction = direction;

    return query;
}

export default function AssetIndex({
    assets,
    filters,
    sort,
    direction,
    options,
    pagination,
    permissions,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const hasFilters =
        filters.search !== '' ||
        filters.status !== '' ||
        filters.category !== '' ||
        filters.location !== '';

    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                index().url,
                toQuery({ ...filters, search }, sort, direction),
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [search, filters, sort, direction]);

    const applyFilters = (next: Partial<AssetFilters>) => {
        router.get(
            index().url,
            toQuery({ ...filters, search, ...next }, sort, direction),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const changeSort = (column: string) => {
        const nextDirection =
            sort === column && direction === 'asc' ? 'desc' : 'asc';

        router.get(index().url, toQuery(filters, column, nextDirection), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const columns: DataTableColumn<AssetRow>[] = [
        {
            accessorKey: 'code',
            header: 'Kode',
            cell: ({ row }) => (
                <Link
                    href={show(row.original.code)}
                    prefetch
                    className="font-mono text-sm font-semibold text-accent-foreground hover:underline"
                >
                    {row.original.code}
                </Link>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Aset',
            cell: ({ row }) => (
                <span className="text-sm font-medium">{row.original.name}</span>
            ),
        },
        {
            accessorKey: 'category',
            header: 'Kategori',
            cell: ({ row }) => (
                <span className="text-sm">{row.original.category}</span>
            ),
        },
        {
            accessorKey: 'location',
            header: 'Lokasi',
            cell: ({ row }) => (
                <span className="text-sm">
                    {row.original.location ?? 'Belum ditetapkan'}
                </span>
            ),
        },
        {
            accessorKey: 'holder',
            header: 'Pemegang',
            cell: ({ row }) => (
                <span className="text-sm">
                    {row.original.holder ?? 'Belum ditetapkan'}
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <AssetStatusBadge value={row.original.statusValue}>
                    {row.original.status}
                </AssetStatusBadge>
            ),
        },
    ];

    const emptyTitle = hasFilters
        ? 'Tidak ada aset yang cocok'
        : 'Belum ada aset';
    const emptyCopy = hasFilters
        ? 'Ubah kata kunci, atau kosongkan filter untuk melihat semua aset.'
        : 'Aset yang dicatat akan muncul di sini beserta status dan riwayatnya.';

    return (
        <>
            <Head title="Inventaris aset" />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pb-1">
                    <div className="grid gap-2">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            Inventaris aset
                        </h1>
                        <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                            Data aset, lokasi berjenjang, dan pemegangnya.
                            Riwayat aset mencatat setiap perubahan status.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {permissions.manage && (
                            <Button
                                variant="secondary"
                                className={secondaryControl}
                                asChild
                            >
                                <Link href={catalog()}>Katalog</Link>
                            </Button>
                        )}
                        {permissions.manage && (
                            <Button className="h-11 rounded-md px-4" asChild>
                                <Link href={create()}>Tambah aset</Link>
                            </Button>
                        )}
                    </div>
                </header>

                <section className="rounded-2xl px-3 pt-2.5 pb-3 helpdesk-surface">
                    <h2 className="mb-1.5 text-[13px] leading-[18px] font-semibold">
                        Filter
                    </h2>

                    <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-4">
                        <div className="grid gap-1">
                            <label
                                htmlFor="asset-search"
                                className={mutedLabel}
                            >
                                Cari
                            </label>
                            <Input
                                id="asset-search"
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Kode, nama, atau serial number"
                                className="h-11 rounded-md md:text-sm"
                            />
                        </div>

                        <div className="grid gap-1">
                            <label
                                htmlFor="asset-status"
                                className={mutedLabel}
                            >
                                Status
                            </label>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="asset-status"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua status
                                    </SelectItem>
                                    {options.statuses.map((status) => (
                                        <SelectItem
                                            key={status.value}
                                            value={status.value}
                                        >
                                            {status.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1">
                            <label
                                htmlFor="asset-category"
                                className={mutedLabel}
                            >
                                Kategori
                            </label>
                            <Select
                                value={filters.category || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        category: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="asset-category"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua kategori
                                    </SelectItem>
                                    {options.categories.map((category) => (
                                        <SelectItem
                                            key={category.value}
                                            value={category.value}
                                        >
                                            {category.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1">
                            <label
                                htmlFor="asset-location"
                                className={mutedLabel}
                            >
                                Lokasi
                            </label>
                            <Select
                                value={filters.location || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        location: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="asset-location"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua lokasi
                                    </SelectItem>
                                    {options.locations.map((location) => (
                                        <SelectItem
                                            key={location.value}
                                            value={location.value}
                                        >
                                            {location.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl helpdesk-surface">
                    <DataTable
                        columns={columns}
                        data={assets}
                        sort={{ column: sort, direction }}
                        onSort={changeSort}
                        sortableColumns={['code', 'name', 'status']}
                        widths={{
                            code: 132,
                            name: 232,
                            category: 164,
                            location: 232,
                            holder: 164,
                            status: 168,
                        }}
                        getRowKey={(asset) => asset.code}
                        empty={
                            <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
                                <p className="text-sm font-medium">
                                    {emptyTitle}
                                </p>
                                <p className="max-w-[44ch] text-sm leading-5 text-muted-foreground">
                                    {emptyCopy}
                                </p>
                                {hasFilters ? (
                                    <Button
                                        variant="secondary"
                                        className={`${secondaryControl} mt-2`}
                                        asChild
                                    >
                                        <Link href={index()}>
                                            Lihat semua aset
                                        </Link>
                                    </Button>
                                ) : (
                                    permissions.manage && (
                                        <Button
                                            className="mt-2 h-11 rounded-md px-4"
                                            asChild
                                        >
                                            <Link href={create()}>
                                                Tambah aset
                                            </Link>
                                        </Button>
                                    )
                                )}
                            </div>
                        }
                        renderMobileRow={(asset) => (
                            <div className="grid gap-2 rounded-xl p-4 helpdesk-surface">
                                <Link
                                    href={show(asset.code)}
                                    className="text-base leading-6 font-medium text-primary"
                                >
                                    {asset.name}
                                </Link>
                                <div className="grid gap-0.5 text-sm leading-5 text-muted-foreground">
                                    <p>
                                        <span className="font-mono">
                                            {asset.code}
                                        </span>
                                        {' · '}
                                        {asset.category}
                                    </p>
                                    <p>
                                        {asset.location ?? 'Belum ada lokasi'}
                                        {' · '}
                                        {asset.holder ?? 'Belum ada pemegang'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <AssetStatusBadge value={asset.statusValue}>
                                        {asset.status}
                                    </AssetStatusBadge>
                                </div>
                            </div>
                        )}
                    />

                    {assets.length > 0 && (
                        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                            <p className="text-sm leading-5 text-muted-foreground">
                                Menampilkan {pagination.from}–{pagination.to}{' '}
                                dari {pagination.total} aset
                            </p>
                            <div className="flex gap-2">
                                {pagination.previousHref ? (
                                    <Button
                                        variant="secondary"
                                        className="h-10 rounded-md px-3"
                                        asChild
                                    >
                                        <Link
                                            href={pagination.previousHref}
                                            preserveScroll
                                        >
                                            Sebelumnya
                                        </Link>
                                    </Button>
                                ) : (
                                    <span className="inline-flex h-10 items-center rounded-md px-3 text-sm text-muted-foreground">
                                        Sebelumnya
                                    </span>
                                )}
                                {pagination.nextHref ? (
                                    <Button
                                        variant="secondary"
                                        className="h-10 rounded-md px-3"
                                        asChild
                                    >
                                        <Link
                                            href={pagination.nextHref}
                                            preserveScroll
                                        >
                                            Berikutnya
                                        </Link>
                                    </Button>
                                ) : (
                                    <span className="inline-flex h-10 items-center rounded-md px-3 text-sm text-muted-foreground">
                                        Berikutnya
                                    </span>
                                )}
                            </div>
                        </footer>
                    )}
                </section>
            </div>
        </>
    );
}

AssetIndex.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
