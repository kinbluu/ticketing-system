import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import {
    TicketBadge,
    priorityTone,
    slaTone,
    statusTone,
} from '@/components/ticket-badge';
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

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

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

export default function TicketIndex({
    tickets,
    filters,
    scope,
    sort,
    direction,
    options,
    pagination,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const isMine = scope === 'mine';
    const hasFilters =
        filters.search !== '' ||
        filters.status !== '' ||
        filters.priority !== '' ||
        filters.team !== '' ||
        filters.type !== '';

    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                index().url,
                toQuery({ ...filters, search }, sort, direction, scope),
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [search, filters, sort, direction, scope]);

    const applyFilters = (next: Partial<TicketFilters>) => {
        router.get(
            index().url,
            toQuery({ ...filters, search, ...next }, sort, direction, scope),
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

    const emptyTitle = hasFilters
        ? 'Tidak ada tiket yang cocok'
        : isMine
          ? 'Belum ada tiket untukmu'
          : 'Belum ada tiket';
    const emptyCopy = hasFilters
        ? 'Ubah kata kunci, atau kosongkan filter untuk melihat semua tiket.'
        : isMine
          ? 'Tiket yang kamu ajukan akan muncul di sini.'
          : 'Tiket baru akan tampil di sini setelah dibuat.';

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
                        <div className="grid gap-1">
                            <label
                                htmlFor="ticket-search"
                                className={mutedLabel}
                            >
                                Cari
                            </label>
                            <Input
                                id="ticket-search"
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Kode atau judul tiket"
                                className="h-11 rounded-md md:text-sm"
                            />
                        </div>

                        <div className="grid gap-1">
                            <label
                                htmlFor="ticket-status"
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
                                    id="ticket-status"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua status
                                    </SelectItem>
                                    {options.statuses.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1">
                            <label
                                htmlFor="ticket-priority"
                                className={mutedLabel}
                            >
                                Prioritas
                            </label>
                            <Select
                                value={filters.priority || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        priority: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="ticket-priority"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua prioritas
                                    </SelectItem>
                                    {options.priorities.map((priority) => (
                                        <SelectItem
                                            key={priority.value}
                                            value={priority.value}
                                        >
                                            {priority.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1">
                            <label htmlFor="ticket-team" className={mutedLabel}>
                                Tim
                            </label>
                            <Select
                                value={filters.team || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        team: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="ticket-team"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua tim
                                    </SelectItem>
                                    {options.teams.map((team) => (
                                        <SelectItem
                                            key={team.value}
                                            value={team.value}
                                        >
                                            {team.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1">
                            <label htmlFor="ticket-type" className={mutedLabel}>
                                Jenis tiket
                            </label>
                            <Select
                                value={filters.type || 'all'}
                                onValueChange={(value) =>
                                    applyFilters({
                                        type: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="ticket-type"
                                    className="h-11 w-full rounded-md bg-card px-3"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Semua jenis
                                    </SelectItem>
                                    {options.types.map((type) => (
                                        <SelectItem
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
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
                        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                            <p className="text-sm leading-5 text-muted-foreground">
                                Menampilkan {pagination.from}–{pagination.to}{' '}
                                dari {pagination.total} tiket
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
