import type { InertiaForm } from '@inertiajs/react';

import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { TicketFormData, TicketPriorityOption } from '@/types/tickets';

type Props = {
    form: InertiaForm<TicketFormData>;
    errors: Record<string, string>;
    priorities: TicketPriorityOption[];
};

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

const selectControl = 'h-11 w-full rounded-md bg-card px-3 text-sm shadow-none';

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

/**
 * Title, description, priority, and due date. Returned as a fragment so the
 * fields keep flowing in the parent form.
 */
export function TicketCoreFields({ form, errors, priorities }: Props) {
    return (
        <>
        <div className="grid gap-1">
            <Label htmlFor="title" className={fieldLabel}>
                Judul
            </Label>
            <Input
                id="title"
                value={form.data.title}
                onChange={(event) =>
                    form.setData('title', event.target.value)
                }
                placeholder="Ringkas masalah dalam satu baris"
                required
                className={inputControl}
            />
            <InputError message={errors.title} />
        </div>

        <div className="grid gap-1">
            <Label htmlFor="description" className={fieldLabel}>
                Deskripsi
            </Label>
            <textarea
                id="description"
                value={form.data.description}
                onChange={(event) =>
                    form.setData('description', event.target.value)
                }
                rows={5}
                required
                placeholder="Ceritakan apa yang terjadi dan apa yang sudah dicoba"
                className="w-full rounded-md border-0 bg-muted px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <InputError message={errors.description} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-1">
                <Label htmlFor="priority" className={fieldLabel}>
                    Prioritas
                </Label>
                <Select
                    value={form.data.priority}
                    onValueChange={(value) =>
                        form.setData('priority', value)
                    }
                >
                    <SelectTrigger id="priority" className={selectControl}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {priorities.map((priority) => (
                            <SelectItem
                                key={priority.value}
                                value={priority.value}
                            >
                                {priority.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={errors.priority} />
            </div>

            <div className="grid gap-1">
                <Label htmlFor="due_at" className={fieldLabel}>
                    Tenggat
                </Label>
                <Input
                    id="due_at"
                    type="datetime-local"
                    value={form.data.due_at}
                    onChange={(event) =>
                        form.setData('due_at', event.target.value)
                    }
                    className={inputControl}
                />
                <InputError message={errors.due_at} />
            </div>
        </div>
        </>
    );
}
