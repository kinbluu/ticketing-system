import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import TicketStatusController from '@/actions/App/Http/Controllers/TicketStatusController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { TicketDetail } from '@/types/tickets';

type Props = {
    ticket: TicketDetail;
};

const cardHeading = 'text-base leading-5 font-medium';

const control = 'h-11 rounded-md bg-card px-3 text-sm shadow-none';

export function TicketStatusForm({ ticket }: Props) {
    const statusForm = useForm({
        status_id: ticket.statusOptions[0]?.value ?? '',
    });

    const submitStatus = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        statusForm.patch(
            TicketStatusController.update.url({ ticket: ticket.code }),
            { preserveScroll: true },
        );
    };

    if (!ticket.permissions.update || ticket.statusOptions.length === 0) {
        return null;
    }

    return (
        <section className="grid gap-3 rounded-2xl p-6 helpdesk-surface">
            <h2 className={cardHeading}>Ubah status</h2>
            <form
                onSubmit={submitStatus}
                className="grid gap-3"
            >
                <Select
                    value={statusForm.data.status_id}
                    onValueChange={(value) =>
                        statusForm.setData(
                            'status_id',
                            value,
                        )
                    }
                >
                    <SelectTrigger
                        aria-label="Status tujuan"
                        className={control}
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ticket.statusOptions.map(
                            (option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ),
                        )}
                    </SelectContent>
                </Select>
                <InputError
                    message={
                        statusForm.errors.status_id
                    }
                />
                <Button
                    type="submit"
                    disabled={statusForm.processing}
                    className="h-11 justify-self-start rounded-md px-4"
                >
                    Simpan status
                </Button>
            </form>
        </section>
    );
}
