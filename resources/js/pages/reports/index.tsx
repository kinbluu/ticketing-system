import { Head, Link, router } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import {
    TicketBadge,
    priorityTone,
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
    filters: {
        type: string;
        status: string;
        team: string;
        from: string;
        to: string;
    };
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

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

export default function ReportIndex({
    tickets,
    filters,
    options,
    pagination,
    exportHref,
}: Props) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);

    const apply = (next: Partial<Props['filters']>) => {
        const query: Record<string, string> = {
            ...filters,
            from,
            to,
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

    const changeDates = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        apply({});
    };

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

                <section className="rounded-2xl px-3 pt-2.5 pb-3 helpdesk-surface">
                    <h2 className="mb-1.5 text-[13px] leading-[18px] font-semibold">
                        Filter
                    </h2>

                    <div className="grid gap-3 md:grid-cols-3">
                        <div className="grid gap-1">
                            <label htmlFor="report-type" className={mutedLabel}>
                                Jenis tiket
                            </label>
                            <Select
                                value={filters.type || 'all'}
                                onValueChange={(value) =>
                                    apply({
                                        type: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="report-type"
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

                        <div className="grid gap-1">
                            <label
                                htmlFor="report-status"
                                className={mutedLabel}
                            >
                                Status
                            </label>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    apply({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="report-status"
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
                            <label htmlFor="report-team" className={mutedLabel}>
                                Tim
                            </label>
                            <Select
                                value={filters.team || 'all'}
                                onValueChange={(value) =>
                                    apply({
                                        team: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    id="report-team"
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
                    </div>

                    <form
                        onSubmit={changeDates}
                        className="mt-3 grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]"
                    >
                        <div className="grid gap-1">
                            <label htmlFor="report-from" className={mutedLabel}>
                                Dari tanggal
                            </label>
                            <Input
                                id="report-from"
                                type="date"
                                value={from}
                                onChange={(event) =>
                                    setFrom(event.target.value)
                                }
                                className="h-11 rounded-md md:text-sm"
                            />
                        </div>
                        <div className="grid gap-1">
                            <label htmlFor="report-to" className={mutedLabel}>
                                Sampai tanggal
                            </label>
                            <Input
                                id="report-to"
                                type="date"
                                value={to}
                                onChange={(event) => setTo(event.target.value)}
                                className="h-11 rounded-md md:text-sm"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="secondary"
                            className="h-11 rounded-md px-4"
                        >
                            Terapkan tanggal
                        </Button>
                    </form>
                </section>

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
