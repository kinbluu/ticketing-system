import { Head } from '@inertiajs/react';

import { TicketForm } from '@/components/ticket-form';
import { index } from '@/routes/tickets';
import type { TicketPriorityOption, TicketTypeOption } from '@/types/tickets';

type Props = {
    types: TicketTypeOption[];
    priorities: TicketPriorityOption[];
};

export default function TicketCreate({ types, priorities }: Props) {
    return (
        <>
            <Head title="Buat tiket" />

            <div className="mx-auto grid w-full max-w-[880px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Buat tiket
                    </h1>
                    <p className="max-w-[68ch] text-[15px] leading-[22px] text-muted-foreground">
                        Pilih jenis tiket lebih dulu. Form menyesuaikan field
                        yang diwajibkan oleh jenis tersebut.
                    </p>
                </header>

                <section className="rounded-2xl p-5 helpdesk-surface md:p-6">
                    <TicketForm types={types} priorities={priorities} />
                </section>
            </div>
        </>
    );
}

TicketCreate.layout = {
    breadcrumbs: [
        { title: 'Tiket', href: index() },
        { title: 'Buat tiket', href: index() },
    ],
};
