import { useForm } from '@inertiajs/react';
import { Paperclip } from 'lucide-react';
import { type FormEvent } from 'react';

import TicketAttachmentController from '@/actions/App/Http/Controllers/TicketAttachmentController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

export function TicketAttachments({ ticket }: Props) {
    const attachmentForm = useForm<{ attachments: File[] }>({
        attachments: [],
    });

    const submitAttachments = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        attachmentForm.post(
            TicketAttachmentController.store.url({ ticket: ticket.code }),
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => attachmentForm.reset(),
            },
        );
    };

    return (
        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Lampiran</h2>

            {ticket.attachments.length === 0 ? (
                <p className="text-sm leading-5 text-muted-foreground">
                    Belum ada lampiran.
                </p>
            ) : (
                <ul className="grid gap-2 text-sm leading-5">
                    {ticket.attachments.map((attachment) => (
                        <li key={attachment.id}>
                            <a
                                href={attachment.url}
                                className="inline-flex items-center gap-2 text-primary hover:underline"
                            >
                                <Paperclip
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                                {attachment.name}
                            </a>
                            <span className="ml-6 text-muted-foreground">
                                {attachment.size}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            <form
                onSubmit={submitAttachments}
                className="grid gap-2"
            >
                <Label
                    htmlFor="attachments"
                    className={fieldLabel}
                >
                    Tambah lampiran
                </Label>
                <Input
                    id="attachments"
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.pdf,.txt,.log"
                    onChange={(event) =>
                        attachmentForm.setData(
                            'attachments',
                            Array.from(
                                event.target.files ?? [],
                            ),
                        )
                    }
                    className="h-11 rounded-md pt-2.5 text-sm"
                />
                <p className="text-sm leading-5 text-muted-foreground">
                    PNG, JPG, PDF, TXT, atau LOG. Maksimal 5 MB
                    per berkas, sampai 5 berkas.
                </p>
                <InputError
                    message={attachmentForm.errors.attachments}
                />
                <Button
                    type="submit"
                    variant="secondary"
                    disabled={
                        attachmentForm.processing ||
                        attachmentForm.data.attachments
                            .length === 0
                    }
                    className="h-11 justify-self-start rounded-md px-4"
                >
                    Unggah lampiran
                </Button>
            </form>
        </section>
    );
}
