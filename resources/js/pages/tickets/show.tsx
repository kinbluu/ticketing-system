import { Head, Link, router } from '@inertiajs/react';
import { Pencil, TicketIcon, Trash2 } from 'lucide-react';

import { TicketApprovals } from '@/components/ticket-approvals';
import { TicketAssets } from '@/components/ticket-assets';
import { TicketAssignment } from '@/components/ticket-assignment';
import { TicketAttachments } from '@/components/ticket-attachments';
import {
    TicketBadge,
    priorityTone,
    slaTone,
    statusTone,
} from '@/components/ticket-badge';
import { TicketConversation } from '@/components/ticket-conversation';
import { TicketLinks } from '@/components/ticket-links';
import { TicketPurchaseSummary } from '@/components/ticket-purchase-summary';
import { TicketStatusForm } from '@/components/ticket-status-form';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { destroy, edit, index } from '@/routes/tickets';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const ticketMetadata = (ticket: TicketDetail): Array<[string, string]> => [
    ['Jenis', ticket.type],
    ['Pelapor', ticket.requester],
    ...(ticket.location === null
        ? []
        : [['Lokasi', ticket.location] as [string, string]]),
    ['Tim', ticket.team ?? 'Belum ditetapkan'],
    ['Assignee', ticket.assignee ?? 'Belum ditugaskan'],
    ['Tenggat', formatDate(ticket.dueAt)],
    ['Dibuat', formatDate(ticket.createdAt)],
];

export default function TicketShow({ ticket }: Props) {
    const metadata = ticketMetadata(ticket);

    const deleteTicket = () => {
        if (
            !window.confirm(
                'Hapus tiket ini? Tindakan ini tidak dapat dibatalkan.',
            )
        ) {
            return;
        }

        router.delete(destroy(ticket.code).url);
    };

    return (
        <>
            <Head title={`${ticket.code} · ${ticket.title}`} />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="flex flex-wrap items-start justify-between gap-3 pb-1">
                    <div className="grid gap-2">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            Detail tiket
                        </h1>
                        <p className="font-mono text-[15px] leading-[22px] text-muted-foreground">
                            {ticket.code}
                            {' · '}
                            {ticket.title}
                        </p>
                    </div>

                    {(ticket.permissions.update ||
                        ticket.permissions.delete) && (
                        <div className="flex flex-wrap gap-2">
                            {ticket.permissions.update && (
                                <Button
                                    variant="secondary"
                                    className="h-11 rounded-md px-4"
                                    asChild
                                >
                                    <Link href={edit(ticket.code)}>
                                        <Pencil
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Edit tiket
                                    </Link>
                                </Button>
                            )}
                            {ticket.permissions.delete && (
                                <Button
                                    variant="secondary"
                                    onClick={deleteTicket}
                                    className="h-11 rounded-md px-4 text-danger"
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Hapus
                                </Button>
                            )}
                        </div>
                    )}
                </header>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-6">
                    <div className="grid gap-4">
                        <TicketConversation ticket={ticket} />

                        <section className="rounded-2xl p-6 helpdesk-surface">
                            <h2 className={cardHeading}>Riwayat</h2>

                            {ticket.history.length === 0 ? (
                                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                                    Belum ada riwayat pada tiket ini.
                                </p>
                            ) : (
                                <ul className="mt-3 grid gap-3 text-sm leading-5">
                                    {ticket.history.map((entry, position) => (
                                        <li key={`history-${position}`}>
                                            <span className="font-mono text-muted-foreground">
                                                {formatDate(entry.time)}
                                            </span>
                                            {' · '}
                                            {entry.text}
                                            {entry.actor
                                                ? ` · ${entry.actor}`
                                                : ''}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <aside className="grid gap-4">
                        <section className="grid gap-4 rounded-2xl bg-info-bg p-6">
                            <div className="flex items-start justify-between gap-4">
                                <h2 className={cardHeading}>Informasi tiket</h2>
                                <TicketIcon
                                    aria-hidden="true"
                                    className="size-5 shrink-0 text-primary"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <TicketBadge tone={statusTone(ticket.status)}>
                                    {ticket.status}
                                </TicketBadge>
                                <TicketBadge
                                    tone={priorityTone(ticket.priority)}
                                >
                                    {ticket.priority}
                                </TicketBadge>
                                <TicketBadge tone={slaTone(ticket.slaLevel)}>
                                    {ticket.sla}
                                </TicketBadge>
                            </div>

                            <dl className="grid gap-1.5 text-sm leading-5">
                                {metadata.map(([label, value]) => (
                                    <div key={label} className="flex gap-1.5">
                                        <dt className="text-muted-foreground">
                                            {label}
                                            {' ·'}
                                        </dt>
                                        <dd className="font-medium">{value}</dd>
                                    </div>
                                ))}
                            </dl>

                            {ticket.fields.length > 0 && (
                                <dl className="grid gap-1.5 border-t border-current/10 pt-3 text-sm leading-5">
                                    {ticket.fields.map((field) => (
                                        <div
                                            key={field.key}
                                            className="grid gap-0.5"
                                        >
                                            <dt className="text-muted-foreground">
                                                {field.label}
                                            </dt>
                                            <dd className="font-medium whitespace-pre-line">
                                                {field.value}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            )}
                        </section>

                        <TicketAssets ticket={ticket} />

                        <TicketApprovals ticket={ticket} />

                        <TicketPurchaseSummary ticket={ticket} />

                        <TicketAssignment ticket={ticket} />

                        <TicketStatusForm ticket={ticket} />

                        <TicketLinks ticket={ticket} />

                        <TicketAttachments ticket={ticket} />
                    </aside>
                </div>
            </div>
        </>
    );
}

TicketShow.layout = {
    breadcrumbs: [
        { title: 'Tiket', href: index() },
        { title: 'Detail tiket', href: index() },
    ],
};
