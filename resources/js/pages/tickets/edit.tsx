import { Head, Link } from '@inertiajs/react';

import { TicketForm } from '@/components/ticket-form';
import { index, show } from '@/routes/tickets';
import type { TicketField, TicketPriorityOption } from '@/types/tickets';

type Props = {
    ticket: {
        code: string;
        title: string;
        description: string;
        type: string;
        slug: string;
        status: string;
        priority: string;
        dueAt: string | null;
        data: Record<string, string>;
        fields: TicketField[];
        items?: Array<{
            name: string;
            quantity: string;
            unit_price: string;
            vendor: string;
            notes: string;
        }>;
    };
    priorities: TicketPriorityOption[];
};

export default function TicketEdit({ ticket, priorities }: Props) {
    return (
        <>
            <Head title={`Edit ${ticket.code}`} />

            <div className="mx-auto grid w-full max-w-[880px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Edit tiket
                    </h1>
                    <p className="text-[15px] leading-[22px] text-muted-foreground">
                        <span className="font-mono">{ticket.code}</span>
                        {' · '}
                        <Link
                            href={show(ticket.code)}
                            className="text-primary hover:underline"
                        >
                            {ticket.title}
                        </Link>
                    </p>
                </header>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <TicketForm ticket={ticket} priorities={priorities} />
                </section>
            </div>
        </>
    );
}

TicketEdit.layout = {
    breadcrumbs: [
        { title: 'Tiket', href: index() },
        { title: 'Edit tiket', href: index() },
    ],
};
