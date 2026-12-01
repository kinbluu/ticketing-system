import { Head, Link, router } from '@inertiajs/react';
import { Download } from 'lucide-react';

import { ReportFilters, type ReportFilterValues } from '@/components/report-filters';
import {
    TicketBadge,
    priorityTone,
    statusTone,
} from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { index } from '@/routes/reports';
import { show } from '@/routes/tickets';
import type { TicketFilterOption } from '@/types/tickets';

type ReportRow = {
    code: string;
    title: string;
    type: string;
    team: string | null;
    assignee: string | null;
    requester: string | null;
    status: string;
    priority: string;
    createdAt: string | null;
    resolvedAt: string | null;
    dueAt: string | null;
};

type Props = {
    tickets: ReportRow[];
    filters: ReportFilterValues;
    options: {
        types: TicketFilterOption[];
        statuses: string[];
        teams: TicketFilterOption[];
    };
    pagination: {
        from: number;
        to: number;
        total: number;
        previousHref: string | null;
        nextHref: string | null;
    };
    exportHref: string;
};

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const columns: DataTableColumn<ReportRow>[] = [
    {
        accessorKey: 'code',
        header: 'Kode',
        cell: ({ row }) => (
            <Link
                href={show(row.original.code)}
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
        accessorKey: 'createdAt',
        header: 'Dibuat',
        cell: ({ row }) => (
            <span className="font-mono text-sm text-muted-foreground">
                {row.original.createdAt
                    ? dateFormatter.format(new Date(row.original.createdAt))
                    : '—'}
            </span>
        ),
    },
];

export default function ReportIndex({
    tickets,
    filters,
    options,
    pagination,
    exportHref,
}: Props) {
    const apply = (next: Partial<ReportFilterValues>) => {
        const query: Record<string, string> = {
            ...filters,
            ...next,
        };

        for (const key of Object.keys(query)) {
            if (query[key] === '') {
                delete query[key];
            }
        }

        router.get(index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <>
            <Head title="Laporan tiket" />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pb-1">
                    <div className="grid gap-2">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            Laporan tiket
                        </h1>
                        <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                            Filter jenis, status, tim, dan rentang tanggal.
                            Ekspor CSV memakai filter serta cakupan akses yang
                            sama.
                        </p>
                    </div>

                    <Button className="h-11 rounded-md px-4" asChild>
                        <a href={exportHref}>
                            <Download aria-hidden="true" />
                            Unduh CSV
                        </a>
                    </Button>
                </header>

                <ReportFilters
                    filters={filters}
                    options={options}
                    onChange={apply}
                />

                <section className="overflow-hidden rounded-2xl helpdesk-surface">
                    <DataTable
                        columns={columns}
                        data={tickets}
                        sort={{ column: 'createdAt', direction: 'desc' }}
                        widths={{
                            code: 128,
                            title: 260,
                            type: 140,
                            team: 140,
                            status: 132,
                            priority: 120,
                            createdAt: 132,
                        }}
                        getRowKey={(ticket) => ticket.code}
                        empty={
                            <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
                                <p className="text-sm font-medium">
                                    Tidak ada tiket pada filter ini
                                </p>
                                <p className="max-w-[44ch] text-sm leading-5 text-muted-foreground">
                                    Ubah jenis, status, tim, atau rentang
                                    tanggal untuk melihat hasil lain.
                                </p>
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
                                <p className="text-sm leading-5 text-muted-foreground">
                                    <span className="font-mono">
                                        {ticket.code}
                                    </span>
                                    {' · '}
                                    {ticket.type}
                                    {' · '}
                                    {ticket.team ?? 'Belum ada tim'}
                                </p>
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

ReportIndex.layout = {
    breadcrumbs: [{ title: 'Laporan', href: index() }],
};
