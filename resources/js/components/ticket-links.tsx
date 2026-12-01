import { Link, router, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketParentController from '@/actions/App/Http/Controllers/TicketParentController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { show } from '@/routes/tickets';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketLinks({ ticket }: Props) {
    const parentForm = useForm({ parent_code: '' });

    const submitParent = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        parentForm.post(
            TicketParentController.store.url({ ticket: ticket.code }),
            {
                preserveScroll: true,
                onSuccess: () => parentForm.reset(),
            },
        );
    };

    const unlinkParent = () => {
        router.delete(
            TicketParentController.destroy.url({ ticket: ticket.code }),
            { preserveScroll: true },
        );
    };

    return (
        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Tiket terkait</h2>

            {ticket.parent === null &&
            ticket.children.length === 0 &&
            !ticket.permissions.link ? (
                <p className="text-sm leading-5 text-muted-foreground">
                    Belum ada tiket parent atau child.
                </p>
            ) : (
                <div className="grid gap-3 text-sm leading-5">
                    {ticket.parent && (
                        <div className="grid gap-1">
                            <p className="text-muted-foreground">
                                Parent
                            </p>
                            <div className="flex items-start justify-between gap-2">
                                <Link
                                    href={show(
                                        ticket.parent.code,
                                    )}
                                    className="text-primary hover:underline"
                                >
                                    <span className="font-mono">
                                        {ticket.parent.code}
                                    </span>
                                    {' · '}
                                    {ticket.parent.title}
                                </Link>
                                {ticket.permissions.link && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={unlinkParent}
                                        className="h-8 shrink-0 rounded-md px-2 text-xs"
                                    >
                                        Lepas
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    {ticket.children.length > 0 && (
                        <div className="grid gap-1">
                            <p className="text-muted-foreground">
                                Child
                            </p>
                            <ul className="grid gap-1">
                                {ticket.children.map(
                                    (child) => (
                                        <li key={child.code}>
                                            <Link
                                                href={show(
                                                    child.code,
                                                )}
                                                className="text-primary hover:underline"
                                            >
                                                <span className="font-mono">
                                                    {child.code}
                                                </span>
                                                {' · '}
                                                {child.title}
                                            </Link>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {ticket.permissions.link && (
                <form
                    onSubmit={submitParent}
                    className="grid gap-2"
                >
                    <Label
                        htmlFor="parent_code"
                        className={fieldLabel}
                    >
                        Kode tiket parent
                    </Label>
                    <div className="flex flex-wrap gap-2">
                        <Input
                            id="parent_code"
                            value={parentForm.data.parent_code}
                            onChange={(event) =>
                                parentForm.setData(
                                    'parent_code',
                                    event.target.value,
                                )
                            }
                            placeholder="FAC-0001"
                            className="h-11 w-full rounded-md font-mono text-sm md:max-w-[220px]"
                        />
                        <Button
                            type="submit"
                            variant="secondary"
                            disabled={parentForm.processing}
                            className="h-11 rounded-md px-4"
                        >
                            Tautkan
                        </Button>
                    </div>
                    <InputError
                        message={parentForm.errors.parent_code}
                    />
                </form>
            )}
        </section>
    );
}
