import { Form, Head } from '@inertiajs/react';
import { TicketIcon } from 'lucide-react';

import TicketController from '@/actions/App/Http/Controllers/TicketController';
import InputError from '@/components/input-error';
import { TicketBadge, statusTone } from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { index } from '@/routes/tickets';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export default function TicketShow({ ticket }: Props) {
    const metadata: Array<[string, string]> = [
        ['Jenis', ticket.type],
        ['Prioritas', ticket.priority],
        ['SLA', ticket.sla],
        ['Pelapor', ticket.requester],
        ['Tim', ticket.team],
        ['Assignee', ticket.assignee ?? 'Belum ditugaskan'],
    ];

    return (
        <>
            <Head title={`${ticket.code} · ${ticket.title}`} />

            <div className="mx-auto grid w-full max-w-[1112px] gap-4 pb-10">
                <header className="grid gap-2 pb-1">
                    <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                        Detail tiket
                    </h1>
                    <p className="font-mono text-[15px] leading-[22px] text-muted-foreground">
                        {ticket.code}
                        {' · '}
                        {ticket.title}
                    </p>
                </header>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-6">
                    <div className="grid gap-4">
                        <section className="rounded-2xl p-6 helpdesk-surface">
                            <h2 className="text-base leading-5 font-medium">
                                Percakapan
                            </h2>

                            {ticket.comments.length === 0 ? (
                                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                                    Belum ada balasan pada tiket ini.
                                </p>
                            ) : (
                                <div className="mt-4 grid gap-3">
                                    {ticket.comments.map(
                                        (comment, position) => (
                                            <article
                                                key={position}
                                                className={cn(
                                                    '-mx-2 grid rounded-2xl px-2 py-3',
                                                    comment.internal
                                                        ? 'bg-warning-bg'
                                                        : 'bg-subtle',
                                                )}
                                            >
                                                <TicketBadge
                                                    tone={
                                                        comment.internal
                                                            ? 'warning'
                                                            : 'info'
                                                    }
                                                    className="justify-self-start"
                                                >
                                                    {comment.internal
                                                        ? 'Catatan internal'
                                                        : 'Komentar publik'}
                                                </TicketBadge>
                                                {comment.author && (
                                                    <p className="mt-3 text-sm leading-5 font-medium">
                                                        {comment.author}
                                                    </p>
                                                )}
                                                {comment.time && (
                                                    <p className="text-sm leading-5 text-muted-foreground">
                                                        {comment.time}
                                                    </p>
                                                )}
                                                <p className="mt-3 text-sm leading-6">
                                                    {comment.body}
                                                </p>
                                            </article>
                                        ),
                                    )}
                                </div>
                            )}

                            <Form
                                {...TicketController.reply.form({
                                    ticket: ticket.code,
                                })}
                                options={{ preserveScroll: true }}
                                resetOnSuccess={['body']}
                                className="mt-5 grid gap-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor="visibility"
                                                className={fieldLabel}
                                            >
                                                Jenis balasan
                                            </Label>
                                            <Select
                                                name="visibility"
                                                defaultValue="public"
                                            >
                                                <SelectTrigger
                                                    id="visibility"
                                                    className={`${control} w-full max-w-[300px]`}
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="public">
                                                        Komentar publik
                                                    </SelectItem>
                                                    <SelectItem value="internal">
                                                        Catatan internal
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <InputError
                                                message={errors.visibility}
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label
                                                htmlFor="body"
                                                className={fieldLabel}
                                            >
                                                Balasan
                                            </Label>
                                            <textarea
                                                id="body"
                                                name="body"
                                                rows={1}
                                                required
                                                placeholder="Tulis balasan"
                                                aria-invalid={Boolean(
                                                    errors.body,
                                                )}
                                                className="h-11 w-full resize-none rounded-md border-0 bg-muted px-3 py-3 text-sm leading-5 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                            />
                                            <InputError message={errors.body} />
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="h-11 justify-self-end rounded-md px-4"
                                        >
                                            Kirim balasan
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </section>

                        <section className="rounded-2xl p-6 helpdesk-surface">
                            <h2 className="text-base leading-5 font-medium">
                                Riwayat dan lampiran
                            </h2>

                            {ticket.history.length === 0 &&
                            ticket.attachments.length === 0 ? (
                                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                                    Belum ada riwayat atau lampiran.
                                </p>
                            ) : (
                                <ul className="mt-3 grid gap-3 text-sm leading-5">
                                    {ticket.history.map((entry, position) => (
                                        <li key={`history-${position}`}>
                                            <span className="font-mono text-muted-foreground">
                                                {entry.time}
                                            </span>
                                            {' · '}
                                            {entry.text}
                                        </li>
                                    ))}
                                    {ticket.attachments.map((name) => (
                                        <li key={name} className="text-primary">
                                            {name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <aside>
                        <section className="grid gap-4 rounded-2xl bg-info-bg p-6">
                            <div className="flex items-start justify-between gap-4">
                                <h2 className="text-base leading-5 font-medium">
                                    Informasi tiket
                                </h2>
                                <TicketIcon
                                    aria-hidden="true"
                                    className="size-5 shrink-0 text-primary"
                                />
                            </div>

                            <TicketBadge
                                tone={statusTone(ticket.status)}
                                className="justify-self-start"
                            >
                                {ticket.status}
                            </TicketBadge>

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

                            <Form
                                {...TicketController.updateStatus.form({
                                    ticket: ticket.code,
                                })}
                                options={{ preserveScroll: true }}
                                className="grid gap-3"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <Label
                                            htmlFor="status"
                                            className={fieldLabel}
                                        >
                                            Ubah status
                                        </Label>
                                        <Select
                                            name="status"
                                            defaultValue={ticket.status}
                                        >
                                            <SelectTrigger
                                                id="status"
                                                className={`${control} w-full`}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {ticket.statusOptions.map(
                                                    (option) => (
                                                        <SelectItem
                                                            key={option}
                                                            value={option}
                                                        >
                                                            {option}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.status} />
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="h-11 justify-self-start rounded-md px-4"
                                        >
                                            Simpan status
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </section>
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
