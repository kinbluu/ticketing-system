import { Head, Link, router } from '@inertiajs/react';

import { FilterSelect } from '@/components/filter-select';
import { ListPagination } from '@/components/list-pagination';
import { SearchField } from '@/components/search-field';
import {
    TicketBadge,
    priorityTone,
    slaTone,
    statusTone,
} from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { useFilterSearch } from '@/hooks/use-filter-search';
import { create, index, show } from '@/routes/tickets';
import type {
    TicketFilterOptions,
    TicketFilters,
    TicketPagination,
    TicketRow,
} from '@/types/tickets';

type Props = {
    tickets: TicketRow[];
    filters: TicketFilters;
    scope: 'all' | 'mine';
    sort: string;
    direction: 'asc' | 'desc';
    options: TicketFilterOptions;
    pagination: TicketPagination;
};

const secondaryControl =
    'h-11 rounded-md px-4 ring-1 ring-foreground/10 ring-inset';

function toQuery(
    filters: TicketFilters,
    sort: string,
    direction: 'asc' | 'desc',
    scope: 'all' | 'mine',
): Record<string, string> {
    const query: Record<string, string> = {};

    for (const [key, value] of Object.entries(filters)) {
        if (value !== '') {
            query[key] = value;
        }
    }

    query.sort = sort;
    query.direction = direction;

    if (scope === 'mine') {
        query.scope = 'mine';
    }

    return query;
}

const hasActiveFilters = (filters: TicketFilters): boolean =>
    Object.values(filters).some((value) => value !== '');

const emptyState = (
    hasFilters: boolean,
    isMine: boolean,
): { title: string; copy: string } => {
    if (hasFilters) {
        return {
            title: 'Tidak ada tiket yang cocok',
            copy: 'Ubah kata kunci, atau kosongkan filter untuk melihat semua tiket.',
        };
    }

    if (isMine) {
        return {
            title: 'Belum ada tiket untukmu',
            copy: 'Tiket yang kamu ajukan akan muncul di sini.',
        };
    }

    return {
        title: 'Belum ada tiket',
        copy: 'Tiket baru akan tampil di sini setelah dibuat.',
    };
};

const columns: DataTableColumn<TicketRow>[] = [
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
        accessorKey: 'title',
        header: 'Tiket',
        cell: ({ row }) => (
            <span className="text-sm font-medium">
                {row.original.title}
            </span>
        ),
    },
    {
        accessorKey: 'type',
        header: 'Jenis',
        cell: ({ row }) => (
            <span className="text-sm">{row.original.type}</span>
        ),
    },
    {
        accessorKey: 'team',
        header: 'Tim',
        cell: ({ row }) => (
            <span className="text-sm">
                {row.original.team ?? 'Belum ada tim'}
            </span>
        ),
    },
    {
        accessorKey: 'assignee',
        header: 'Assignee',
        cell: ({ row }) => (
            <span className="text-sm">
                {row.original.assignee ?? 'Belum ditugaskan'}
            </span>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
            <TicketBadge tone={statusTone(row.original.status)}>
                {row.original.status}
            </TicketBadge>
        ),
    },
    {
        accessorKey: 'priority',
        header: 'Prioritas',
        cell: ({ row }) => (
            <TicketBadge tone={priorityTone(row.original.priority)}>
                {row.original.priority}
            </TicketBadge>
        ),
    },
    {
        id: 'due_at',
        accessorFn: (row) => row.sla,
        header: 'SLA',
        cell: ({ row }) => (
            <TicketBadge tone={slaTone(row.original.slaLevel)}>
                {row.original.sla}
            </TicketBadge>
        ),
    },
];

export default function TicketIndex({
    tickets,
    filters,
    scope,
    sort,
    direction,
    options,
    pagination,
}: Props) {
    const isMine = scope === 'mine';
    const hasFilters = hasActiveFilters(filters);
    const statusOptions = options.statuses.map((status) => ({
        value: status,
        label: status,
    }));

    const applyFilters = (
        searchValue: string,
        next: Partial<TicketFilters> = {},
    ) => {
        router.get(
            index().url,
            toQuery(
                { ...filters, search: searchValue, ...next },
                sort,
                direction,
                scope,
            ),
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

    const changeFilter = (next: Partial<TicketFilters>) => {
        search.cancel();
        applyFilters(search.read(), next);
    };

    const changeSort = (column: string) => {
        const nextDirection =
            sort === column && direction === 'asc' ? 'desc' : 'asc';

        router.get(
            index().url,
            toQuery(filters, column, nextDirection, scope),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const empty = emptyState(hasFilters, isMine);

    return (
        <>
            <Head title={isMine ? 'Tiket saya' : 'Daftar tiket'} />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pb-1">
                    <div className="grid gap-2">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            {isMine ? 'Tiket saya' : 'Daftar tiket'}
                        </h1>
                        <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                            {isMine
                                ? 'Tiket yang kamu ajukan, lengkap dengan status, prioritas, dan tenggat SLA.'
                                : 'Cari tiket dalam cakupan aksesmu, lalu saring berdasarkan jenis, status, prioritas, atau tenggat.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={
                                isMine
                                    ? index()
                                    : index({ query: { scope: 'mine' } })
                            }
                            className="inline-flex h-11 items-center text-sm font-medium text-primary hover:underline"
                        >
                            {isMine ? 'Semua tiket' : 'Tiket saya'}
                        </Link>
                        <Button asChild className="h-11 rounded-md px-4">
                            <Link href={create()}>Buat tiket</Link>
                        </Button>
                    </div>
                </header>

                <section className="rounded-2xl px-3 pt-2.5 pb-3 helpdesk-surface">
                    <h2 className="mb-1.5 text-[13px] leading-[18px] font-semibold">
                        Filter
                    </h2>

                    <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] md:gap-4">
                        <SearchField
                            id="ticket-search"
                            label="Cari"
                            placeholder="Kode atau judul tiket"
                            defaultValue={search.defaultValue}
                            onChange={search.change}
                        />

                        <FilterSelect
                            id="ticket-status"
                            label="Status"
                            allLabel="Semua status"
                            value={filters.status}
                            options={statusOptions}
                            onChange={(status) => changeFilter({ status })}
                        />

                        <FilterSelect
                            id="ticket-priority"
                            label="Prioritas"
                            allLabel="Semua prioritas"
                            value={filters.priority}
                            options={options.priorities}
                            onChange={(priority) => changeFilter({ priority })}
                        />

                        <FilterSelect
                            id="ticket-team"
                            label="Tim"
                            allLabel="Semua tim"
                            value={filters.team}
                            options={options.teams}
                            onChange={(team) => changeFilter({ team })}
                        />

                        <FilterSelect
                            id="ticket-type"
                            label="Jenis tiket"
                            allLabel="Semua jenis"
                            value={filters.type}
                            options={options.types}
                            onChange={(type) => changeFilter({ type })}
                        />
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl helpdesk-surface">
                    <DataTable
                        columns={columns}
                        data={tickets}
                        sort={{ column: sort, direction }}
                        onSort={changeSort}
                        sortableColumns={[
                            'code',
                            'title',
                            'status',
                            'priority',
                            'due_at',
                        ]}
                        widths={{
                            code: 128,
                            title: 232,
                            type: 132,
                            team: 132,
                            assignee: 148,
                            status: 132,
                            priority: 108,
                            due_at: 172,
                        }}
                        getRowKey={(ticket) => ticket.code}
                        empty={
                            <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
                                <p className="text-sm font-medium">
                                    {empty.title}
                                </p>
                                <p className="max-w-[44ch] text-sm leading-5 text-muted-foreground">
                                    {empty.copy}
                                </p>
                                {hasFilters ? (
                                    <Button
                                        variant="secondary"
                                        className={`${secondaryControl} mt-2`}
                                        asChild
                                    >
                                        <Link href={index()}>
                                            Lihat semua tiket
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button
                                        className="mt-2 h-11 rounded-md px-4"
                                        asChild
                                    >
                                        <Link href={create()}>Buat tiket</Link>
                                    </Button>
                                )}
                            </div>
                        }
                        renderMobileRow={(ticket) => (
                            <div className="grid gap-2 rounded-xl p-4 helpdesk-surface">
                                <Link
                                    href={show(ticket.code)}
                                    className="text-base leading-6 font-medium text-primary"
                                >
                                    {ticket.title}
                                </Link>
                                <div className="grid gap-0.5 text-sm leading-5 text-muted-foreground">
                                    <p>
                                        <span className="font-mono">
                                            {ticket.code}
                                        </span>
                                        {' · '}
                                        {ticket.type}
                                    </p>
                                    <p>
                                        {ticket.team ?? 'Belum ada tim'}
                                        {' · '}
                                        {ticket.assignee ?? 'Belum ditugaskan'}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    <TicketBadge
                                        tone={statusTone(ticket.status)}
                                    >
                                        {ticket.status}
                                    </TicketBadge>
                                    <TicketBadge
                                        tone={priorityTone(ticket.priority)}
                                    >
                                        {ticket.priority}
                                    </TicketBadge>
                                    <TicketBadge
                                        tone={slaTone(ticket.slaLevel)}
                                    >
                                        {ticket.sla}
                                    </TicketBadge>
                                </div>
                            </div>
                        )}
                    />

                    {tickets.length > 0 && (
                        <ListPagination
                            from={pagination.from}
                            to={pagination.to}
                            total={pagination.total}
                            unit="tiket"
                            previousHref={pagination.previousHref}
                            nextHref={pagination.nextHref}
                        />
                    )}
                </section>
            </div>
        </>
    );
}
