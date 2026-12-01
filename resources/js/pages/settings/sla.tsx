import { Head, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { update } from '@/routes/sla';

type Target = {
    priority: string;
    label: string;
    response_minutes: number;
    resolution_minutes: number;
};

type Props = {
    targets: Target[];
};

const fieldLabel = 'text-sm leading-5 font-normal text-muted-foreground';

const inputControl = 'h-11 w-full rounded-md text-sm shadow-none';

function formatMinutes(minutes: number): string {
    if (minutes <= 0) {
        return 'belum diatur';
    }

    if (minutes < 60) {
        return `${minutes} menit`;
    }

    const hours = Math.round((minutes / 60) * 10) / 10;

    return `${hours} jam`;
}

export default function SlaSettings({ targets }: Props) {
    const form = useForm({
        targets: targets.map((target) => ({
            priority: target.priority,
            response_minutes: String(target.response_minutes),
            resolution_minutes: String(target.resolution_minutes),
        })),
    });

    const errors = form.errors as Record<string, string>;

    const setValue = (
        index: number,
        field: 'response_minutes' | 'resolution_minutes',
        value: string,
    ) => {
        form.setData(
            'targets',
            form.data.targets.map((target, position) =>
                position === index ? { ...target, [field]: value } : target,
            ),
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.patch(update().url, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Target SLA" />

            <form
                onSubmit={submit}
                className="grid gap-4 rounded-3xl p-5 helpdesk-surface md:p-6"
            >
                <div className="grid gap-1">
                    <h2 className="text-base leading-6">Target SLA</h2>
                    <p className="text-sm leading-5 text-muted-foreground">
                        Target respons dan penyelesaian per prioritas, dihitung
                        dalam menit. Tenggat tiket baru memakai target
                        penyelesaian prioritasnya.
                    </p>
                </div>

                <ul className="grid gap-3">
                    {form.data.targets.map((target, index) => {
                        const label =
                            targets.find(
                                (item) => item.priority === target.priority,
                            )?.label ?? target.priority;

                        return (
                            <li
                                key={target.priority}
                                className="grid gap-3 rounded-2xl border border-border p-4 md:grid-cols-[1fr_1fr_1fr]"
                            >
                                <div className="grid gap-0.5">
                                    <p className="text-sm font-medium">
                                        {label}
                                    </p>
                                    <p className="text-sm leading-5 text-muted-foreground">
                                        Respons{' '}
                                        {formatMinutes(
                                            Number(target.response_minutes),
                                        )}
                                        {' · '}
                                        Selesai{' '}
                                        {formatMinutes(
                                            Number(target.resolution_minutes),
                                        )}
                                    </p>
                                </div>

                                <div className="grid gap-1">
                                    <Label
                                        htmlFor={`response-${target.priority}`}
                                        className={fieldLabel}
                                    >
                                        Target respons (menit)
                                    </Label>
                                    <Input
                                        id={`response-${target.priority}`}
                                        type="number"
                                        min="1"
                                        max="10080"
                                        value={target.response_minutes}
                                        onChange={(event) =>
                                            setValue(
                                                index,
                                                'response_minutes',
                                                event.target.value,
                                            )
                                        }
                                        className={inputControl}
                                    />
                                    <InputError
                                        message={
                                            errors[
                                                `targets.${index}.response_minutes`
                                            ]
                                        }
                                    />
                                </div>

                                <div className="grid gap-1">
                                    <Label
                                        htmlFor={`resolution-${target.priority}`}
                                        className={fieldLabel}
                                    >
                                        Target penyelesaian (menit)
                                    </Label>
                                    <Input
                                        id={`resolution-${target.priority}`}
                                        type="number"
                                        min="1"
                                        max="525600"
                                        value={target.resolution_minutes}
                                        onChange={(event) =>
                                            setValue(
                                                index,
                                                'resolution_minutes',
                                                event.target.value,
                                            )
                                        }
                                        className={inputControl}
                                    />
                                    <InputError
                                        message={
                                            errors[
                                                `targets.${index}.resolution_minutes`
                                            ]
                                        }
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>

                <Button
                    type="submit"
                    disabled={form.processing}
                    className="h-11 justify-self-start rounded-md px-4"
                >
                    {form.processing ? 'Menyimpan…' : 'Simpan target'}
                </Button>
            </form>
        </>
    );
}

SlaSettings.layout = {
    breadcrumbs: [{ title: 'Target SLA', href: '/settings/sla' }],
};
