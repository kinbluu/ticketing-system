import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketCommentController from '@/actions/App/Http/Controllers/TicketCommentController';
import InputError from '@/components/input-error';
import { TicketBadge } from '@/components/ticket-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketConversation({ ticket }: Props) {
    const reply = useForm({ type: 'public', body: '' });

    const submitReply = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        reply.post(TicketCommentController.store.url({ ticket: ticket.code }), {
            preserveScroll: true,
            onSuccess: () => reply.reset('body'),
        });
    };

    return (
        <section className="rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Percakapan</h2>

            {ticket.comments.length === 0 ? (
                <p className="mt-4 text-sm leading-5 text-muted-foreground">
                    Belum ada balasan pada tiket ini.
                </p>
            ) : (
                <div className="mt-4 grid gap-3">
                    {ticket.comments.map((comment) => (
                        <article
                            key={comment.id}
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
                                    {formatDate(comment.time)}
                                </p>
                            )}
                            <p className="mt-3 text-sm leading-6 whitespace-pre-line">
                                {comment.body}
                            </p>
                        </article>
                    ))}
                </div>
            )}

            <form
                onSubmit={submitReply}
                className="mt-5 grid gap-4"
            >
                {ticket.permissions.internalNote && (
                    <div className="grid gap-1">
                        <Label
                            htmlFor="reply-type"
                            className={fieldLabel}
                        >
                            Jenis balasan
                        </Label>
                        <Select
                            value={reply.data.type}
                            onValueChange={(value) =>
                                reply.setData('type', value)
                            }
                        >
                            <SelectTrigger
                                id="reply-type"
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
                            message={reply.errors.type}
                        />
                    </div>
                )}

                <div className="grid gap-1">
                    <Label
                        htmlFor="reply-body"
                        className={fieldLabel}
                    >
                        Balasan
                    </Label>
                    <textarea
                        id="reply-body"
                        value={reply.data.body}
                        onChange={(event) =>
                            reply.setData(
                                'body',
                                event.target.value,
                            )
                        }
                        rows={3}
                        required
                        placeholder="Tulis balasan"
                        aria-invalid={Boolean(
                            reply.errors.body,
                        )}
                        className="w-full resize-y rounded-md border-0 bg-muted px-3 py-2.5 text-sm leading-5 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                    <InputError message={reply.errors.body} />
                </div>

                <Button
                    type="submit"
                    disabled={reply.processing}
                    className="h-11 justify-self-end rounded-md px-4"
                >
                    Kirim balasan
                </Button>
            </form>
        </section>
    );
}
