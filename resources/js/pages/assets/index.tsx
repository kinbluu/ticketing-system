import { Head, Link, router } from '@inertiajs/react';

import { AssetStatusBadge } from '@/components/asset-badge';
import { FilterSelect } from '@/components/filter-select';
import { ListPagination } from '@/components/list-pagination';
import { SearchField } from '@/components/search-field';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useFilterSearch } from '@/hooks/use-filter-search';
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

const hasActiveFilters = (filters: AssetFilters): boolean =>
    Object.values(filters).some((value) => value !== '');

export default function AssetIndex({
    assets,
    filters,
    sort,
    direction,
    options,
    pagination,
    permissions,
}: Props) {
    const hasFilters = hasActiveFilters(filters);

    const applyFilters = (
        searchValue: string,
        next: Partial<AssetFilters> = {},
    ) => {
        router.get(
            index().url,
            toQuery({ ...filters, search: searchValue, ...next }, sort, direction),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const search = useFilterSearch(filters.search, (value) =>
        applyFilters(value),
    );

    const changeFilter = (next: Partial<AssetFilters>) => {
        search.cancel();
        applyFilters(search.read(), next);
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
                        <SearchField
                            id="asset-search"
                            label="Cari"
                            placeholder="Kode, nama, atau serial number"
                            defaultValue={search.defaultValue}
                            onChange={search.change}
                        />

                        <FilterSelect
                            id="asset-status"
                            label="Status"
                            allLabel="Semua status"
                            value={filters.status}
                            options={options.statuses}
                            onChange={(status) => changeFilter({ status })}
                        />

                        <FilterSelect
                            id="asset-category"
                            label="Kategori"
                            allLabel="Semua kategori"
                            value={filters.category}
                            options={options.categories}
                            onChange={(category) => changeFilter({ category })}
                        />

                        <FilterSelect
                            id="asset-location"
                            label="Lokasi"
                            allLabel="Semua lokasi"
                            value={filters.location}
                            options={options.locations}
                            onChange={(location) => changeFilter({ location })}
                        />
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
                        <ListPagination
                            from={pagination.from}
                            to={pagination.to}
                            total={pagination.total}
                            unit="aset"
                            previousHref={pagination.previousHref}
                            nextHref={pagination.nextHref}
                        />
                    )}
                </section>
            </div>
        </>
    );
}

AssetIndex.layout = {
    breadcrumbs: [{ title: 'Inventaris', href: index() }],
};
