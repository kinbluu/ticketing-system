import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import {
    TicketBadge,
    priorityTone,
    slaTone,
    statusTone,
} from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index, show } from '@/routes/tickets';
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
    options: TicketFilterOptions;
    pagination: TicketPagination;
};

const secondaryControl =
    'h-11 rounded-md px-4 ring-1 ring-foreground/10 ring-inset';

const cell = 'pr-6 align-middle';

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

function toQuery(
    filters: TicketFilters,
    scope: 'all' | 'mine',
): Record<string, string> {
    const query: Record<string, string> = {};

    for (const [key, value] of Object.entries(filters)) {
        if (value !== '') {
            query[key] = value;
        }
    }

    if (scope === 'mine') {
        query.scope = 'mine';
    }

    return query;
}

export default function TicketIndex({
    tickets,
    filters,
    scope,
    options,
    pagination,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const isMine = scope === 'mine';
    const hasFilters =
        filters.search !== '' ||
        filters.status !== '' ||
        filters.priority !== '' ||
        filters.team !== '';

    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(index().url, toQuery({ ...filters, search }, scope), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 350);

        return () => clearTimeout(timer);
    }, [search, filters, scope]);

    const applyFilters = (next: Partial<TicketFilters>) => {
        router.get(
            index().url,
            toQuery({ ...filters, search, ...next }, scope),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const emptyTitle = hasFilters
        ? 'Tidak ada tiket yang cocok'
        : isMine
          ? 'Belum ada tiket untukmu'
          : 'Belum ada tiket';
    const emptyCopy = hasFilters
        ? 'Ubah kata kunci, atau kosongkan filter untuk melihat semua tiket.'
        : isMine
          ? 'Tiket muncul di sini setelah tim menugaskannya kepadamu.'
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
                                ? 'Tiket yang ditugaskan kepadamu, lengkap dengan status, prioritas, dan tenggat SLA.'
                                : 'Cari tiket dalam cakupan tim, lalu saring berdasarkan status, prioritas, atau SLA.'}
                        </p>
                    </div>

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
                </header>

                <section className="rounded-2xl px-3 pt-2.5 pb-3 helpdesk-surface">
                    <h2 className="mb-1.5 text-[13px] leading-[18px] font-semibold">
                        Filter
                    </h2>

                    <div className="grid gap-3 md:grid-cols-[1.48fr_1fr_1fr_1.33fr] md:gap-4">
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
                                            key={priority}
                                            value={priority}
                                        >
                                            {priority}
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
                                        <SelectItem key={team} value={team}>
                                            {team}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl helpdesk-surface">
                    {tickets.length === 0 ? (
                        <div className="grid justify-items-center gap-2 px-6 py-12 text-center">
                            <p className="text-sm font-medium">{emptyTitle}</p>
                            <p className="max-w-[44ch] text-sm leading-5 text-muted-foreground">
                                {emptyCopy}
                            </p>
                            {(hasFilters || isMine) && (
                                <Button
                                    variant="secondary"
                                    className={`${secondaryControl} mt-2`}
                                    asChild
                                >
                                    <Link href={index()}>
                                        Lihat semua tiket
                                    </Link>
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="hidden md:block">
                                <table className="w-full table-fixed border-collapse text-left">
                                    <thead>
                                        <tr className="h-12 border-b border-border bg-subtle">
                                            <th
                                                scope="col"
                                                className="w-[136px] pr-6 pl-4 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Kode
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[244px] pr-6 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Tiket
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[148px] pr-6 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Tim
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[148px] pr-6 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Assignee
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[132px] pr-6 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[112px] pr-6 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                Prioritas
                                            </th>
                                            <th
                                                scope="col"
                                                className="w-[192px] pr-2 text-sm leading-5 font-medium text-muted-foreground"
                                            >
                                                SLA
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tickets.map((ticket) => (
                                            <tr
                                                key={ticket.code}
                                                className="h-16 border-t border-border"
                                            >
                                                <td className={`${cell} pl-4`}>
                                                    <Link
                                                        href={show(ticket.code)}
                                                        prefetch
                                                        className="font-mono text-sm font-semibold text-accent-foreground hover:underline"
                                                    >
                                                        {ticket.code}
                                                    </Link>
                                                </td>
                                                <td
                                                    className={`${cell} text-sm font-medium`}
                                                >
                                                    {ticket.title}
                                                </td>
                                                <td
                                                    className={`${cell} text-sm`}
                                                >
                                                    {ticket.team}
                                                </td>
                                                <td
                                                    className={`${cell} text-sm`}
                                                >
                                                    {ticket.assignee ??
                                                        'Belum ditugaskan'}
                                                </td>
                                                <td className={cell}>
                                                    <TicketBadge
                                                        tone={statusTone(
                                                            ticket.status,
                                                        )}
                                                    >
                                                        {ticket.status}
                                                    </TicketBadge>
                                                </td>
                                                <td className={cell}>
                                                    <TicketBadge
                                                        tone={priorityTone(
                                                            ticket.priority,
                                                        )}
                                                    >
                                                        {ticket.priority}
                                                    </TicketBadge>
                                                </td>
                                                <td className="pr-2 align-middle">
                                                    <TicketBadge
                                                        tone={slaTone(
                                                            ticket.slaLevel,
                                                        )}
                                                    >
                                                        {ticket.sla}
                                                    </TicketBadge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <ul className="grid gap-3 p-3 md:hidden">
                                {tickets.map((ticket) => (
                                    <li
                                        key={ticket.code}
                                        className="grid gap-2 rounded-xl p-4 helpdesk-surface"
                                    >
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
                                                {ticket.team}
                                                {' · '}
                                                {ticket.assignee ??
                                                    'Belum ditugaskan'}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            <TicketBadge
                                                tone={statusTone(ticket.status)}
                                            >
                                                {ticket.status}
                                            </TicketBadge>
                                            <TicketBadge
                                                tone={priorityTone(
                                                    ticket.priority,
                                                )}
                                            >
                                                {ticket.priority}
                                            </TicketBadge>
                                            <TicketBadge
                                                tone={slaTone(ticket.slaLevel)}
                                            >
                                                {ticket.sla}
                                            </TicketBadge>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>

                {pagination.total > 0 && (
                    <nav
                        aria-label="Paginasi daftar tiket"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg px-3 py-2.5 helpdesk-surface"
                    >
                        <p className="text-sm leading-5 text-muted-foreground">
                            Menampilkan {pagination.from}–{pagination.to} dari{' '}
                            {pagination.total} tiket
                        </p>
                        <div className="flex gap-3">
                            {pagination.previousHref ? (
                                <Button
                                    variant="secondary"
                                    className={secondaryControl}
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
                                <Button
                                    variant="secondary"
                                    className={secondaryControl}
                                    disabled
                                >
                                    Sebelumnya
                                </Button>
                            )}
                            {pagination.nextHref ? (
                                <Button
                                    variant="secondary"
                                    className={secondaryControl}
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
                                <Button
                                    variant="secondary"
                                    className={secondaryControl}
                                    disabled
                                >
                                    Berikutnya
                                </Button>
                            )}
                        </div>
                    </nav>
                )}
            </div>
        </>
    );
}

TicketIndex.layout = {
    breadcrumbs: [
        { title: 'Tiket', href: index() },
        { title: 'Daftar tiket', href: index() },
    ],
};
