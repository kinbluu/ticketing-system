import { type FormEvent } from 'react';

import { FilterSelect } from '@/components/filter-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { TicketFilterOption } from '@/types/tickets';

export type ReportFilterValues = {
    type: string;
    status: string;
    team: string;
    from: string;
    to: string;
};

type Props = {
    filters: ReportFilterValues;
    options: {
        types: TicketFilterOption[];
        statuses: string[];
        teams: TicketFilterOption[];
    };
    onChange: (next: Partial<ReportFilterValues>) => void;
};

const mutedLabel = 'text-sm leading-5 text-muted-foreground';

/**
 * Report filters. The date inputs are read from the submitted form, so no copy
 * of the filter values lives in React state.
 */
export function ReportFilters({ filters, options, onChange }: Props) {
    const statusOptions = options.statuses.map((status) => ({
        value: status,
        label: status,
    }));

    const submitDates = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const data = new FormData(event.currentTarget);

        onChange({
            from: String(data.get('from') ?? ''),
            to: String(data.get('to') ?? ''),
        });
    };

    return (
        <section className="rounded-2xl px-3 pt-2.5 pb-3 helpdesk-surface">
            <h2 className="mb-1.5 text-[13px] leading-[18px] font-semibold">
                Filter
            </h2>

            <div className="grid gap-3 md:grid-cols-3">
                <FilterSelect
                    id="report-type"
                    label="Jenis tiket"
                    allLabel="Semua jenis"
                    value={filters.type}
                    options={options.types}
                    onChange={(type) => onChange({ type })}
                />

                <FilterSelect
                    id="report-status"
                    label="Status"
                    allLabel="Semua status"
                    value={filters.status}
                    options={statusOptions}
                    onChange={(status) => onChange({ status })}
                />

                <FilterSelect
                    id="report-team"
                    label="Tim"
                    allLabel="Semua tim"
                    value={filters.team}
                    options={options.teams}
                    onChange={(team) => onChange({ team })}
                />
            </div>

            <form
                onSubmit={submitDates}
                className="mt-3 grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]"
            >
                <div className="grid gap-1">
                    <label htmlFor="report-from" className={mutedLabel}>
                        Dari tanggal
                    </label>
                    <Input
                        id="report-from"
                        name="from"
                        type="date"
                        defaultValue={filters.from}
                        className="h-11 rounded-md md:text-sm"
                    />
                </div>
                <div className="grid gap-1">
                    <label htmlFor="report-to" className={mutedLabel}>
                        Sampai tanggal
                    </label>
                    <Input
                        id="report-to"
                        name="to"
                        type="date"
                        defaultValue={filters.to}
                        className="h-11 rounded-md md:text-sm"
                    />
                </div>
                <Button
                    type="submit"
                    variant="secondary"
                    className="h-11 rounded-md px-4"
                >
                    Terapkan tanggal
                </Button>
            </form>
        </section>
    );
}
