import { Head } from '@inertiajs/react';
import { barY, defineChart } from '@tanstack/charts';
import { group } from '@tanstack/charts/group';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { tooltip } from '@tanstack/charts/tooltip';
import {
    CalendarDays,
    CircleAlert,
    CircleCheck,
    Clock,
    Inbox,
} from 'lucide-react';
import { useMemo } from 'react';

import { ChartSurface } from '@/components/ui/chart';
import { dashboard } from '@/routes';

type TrendRow = { day: string; state: string; total: number };
type CountRow = { label: string; total: number };

type Props = {
    stats: {
        total: number;
        open: number;
        overdue: number;
        resolved: number;
        averageResolutionHours: number | null;
    };
    byStatus: CountRow[];
    byType: CountRow[];
    byPriority: CountRow[];
    workload: Array<{ name: string; total: number }>;
    trend: TrendRow[];
};

const todayFormatter = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
    timeZone: 'Asia/Jakarta',
});

export default function Dashboard({
    stats,
    byStatus,
    byType,
    byPriority,
    workload,
    trend,
}: Props) {
    const today = todayFormatter.format(new Date());

    const cards = [
        {
            title: 'Tiket terbuka',
            value: String(stats.open),
            hint: `${stats.total} tiket dalam cakupanmu`,
            icon: Inbox,
        },
        {
            title: 'Terlambat SLA',
            value: String(stats.overdue),
            hint: 'Tiket terbuka yang melewati tenggat',
            icon: CircleAlert,
        },
        {
            title: 'Rata-rata penyelesaian',
            value:
                stats.averageResolutionHours === null
                    ? '—'
                    : `${stats.averageResolutionHours} jam`,
            hint: `${stats.resolved} tiket selesai`,
            icon: Clock,
        },
        {
            title: 'Selesai',
            value: String(stats.resolved),
            hint: 'Tiket dengan waktu penyelesaian tercatat',
            icon: CircleCheck,
        },
    ];

    const trendChart = useMemo(
        () =>
            defineChart({
                marks: [
                    barY(trend, {
                        x: 'day',
                        y: 'total',
                        z: 'state',
                        layout: group({ padding: 0.16 }),
                        radius: { end: 3 },
                    }),
                ],
                scales: {
                    x: { scale: () => scaleBand<string>().padding(0.32) },
                    y: { scale: scaleLinear, nice: true, grid: true },
                },
                focus: 'group-x',
                tooltip: {
                    use: tooltip,
                    items: [{ channel: 'y', label: 'Tiket' }],
                },
            }),
        [trend],
    );

    const statusChart = useMemo(
        () =>
            defineChart({
                marks: [
                    barY(byStatus, {
                        x: 'label',
                        y: 'total',
                        radius: { end: 3 },
                    }),
                ],
                scales: {
                    x: { scale: () => scaleBand<string>().padding(0.32) },
                    y: { scale: scaleLinear, nice: true, grid: true },
                },
                tooltip: {
                    use: tooltip,
                    items: [{ channel: 'y', label: 'Tiket' }],
                },
            }),
        [byStatus],
    );

    return (
        <>
            <Head title="Ringkasan" />
            <div className="mx-auto grid w-full max-w-[1200px] gap-6 md:px-2">
                <header className="grid gap-2">
                    <p className="flex items-center gap-2 text-[15px] text-muted-foreground md:text-[13px]">
                        <CalendarDays className="size-4" />
                        {today}
                    </p>
                    <h1 className="text-[28px] leading-tight tracking-tight md:text-[36px]">
                        Ringkasan helpdesk
                    </h1>
                    <p className="text-[15px] leading-5 text-muted-foreground md:text-[13px]">
                        Angka di bawah mengikuti cakupan akses akunmu.
                    </p>
                </header>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map(({ title, value, hint, icon: Icon }) => (
                        <section
                            key={title}
                            className="grid content-start gap-2 rounded-3xl p-5 helpdesk-surface md:p-6"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-sm leading-5 text-muted-foreground">
                                    {title}
                                </h2>
                                <Icon
                                    aria-hidden="true"
                                    className="size-8 shrink-0 rounded-lg bg-accent p-1.5 text-accent-foreground"
                                />
                            </div>
                            <p className="text-3xl leading-tight font-medium">
                                {value}
                            </p>
                            <p className="text-sm leading-5 text-muted-foreground">
                                {hint}
                            </p>
                        </section>
                    ))}
                </div>

                <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <h2 className="text-base leading-6">Tren tujuh hari</h2>
                        <ul className="flex items-center gap-4 text-[13px] leading-5 text-muted-foreground">
                            <li className="flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="size-2.5 rounded-full bg-chart-1"
                                />
                                Masuk
                            </li>
                            <li className="flex items-center gap-2">
                                <span
                                    aria-hidden="true"
                                    className="size-2.5 rounded-full bg-chart-2"
                                />
                                Selesai
                            </li>
                        </ul>
                    </div>
                    {stats.total === 0 ? (
                        <p className="text-sm leading-5 text-muted-foreground">
                            Belum ada tiket dalam cakupanmu.
                        </p>
                    ) : (
                        <ChartSurface
                            definition={trendChart}
                            ariaLabel="Tiket masuk dan selesai per hari selama tujuh hari terakhir"
                            height={220}
                        />
                    )}
                </section>

                <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                        <h2 className="text-base leading-6">
                            Tiket per status
                        </h2>
                        {byStatus.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Belum ada tiket untuk dihitung.
                            </p>
                        ) : (
                            <ChartSurface
                                definition={statusChart}
                                ariaLabel="Jumlah tiket per status"
                                height={200}
                            />
                        )}
                    </section>

                    <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                        <h2 className="text-base leading-6">
                            Beban kerja agent
                        </h2>
                        {workload.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Tidak ada tiket terbuka yang ditugaskan.
                            </p>
                        ) : (
                            <ul className="grid gap-2">
                                {workload.map((row) => (
                                    <li
                                        key={row.name}
                                        className="flex items-center justify-between gap-3 text-sm leading-5"
                                    >
                                        <span className="truncate">
                                            {row.name}
                                        </span>
                                        <span className="font-medium">
                                            {row.total}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                        <h2 className="text-base leading-6">Tiket per jenis</h2>
                        {byType.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Belum ada tiket.
                            </p>
                        ) : (
                            <ul className="grid gap-2">
                                {byType.map((row) => (
                                    <li
                                        key={row.label}
                                        className="flex items-center justify-between gap-3 text-sm leading-5"
                                    >
                                        <span>{row.label}</span>
                                        <span className="font-medium">
                                            {row.total}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                        <h2 className="text-base leading-6">
                            Tiket per prioritas
                        </h2>
                        {byPriority.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Belum ada tiket.
                            </p>
                        ) : (
                            <ul className="grid gap-2">
                                {byPriority.map((row) => (
                                    <li
                                        key={row.label}
                                        className="flex items-center justify-between gap-3 text-sm leading-5"
                                    >
                                        <span>{row.label}</span>
                                        <span className="font-medium">
                                            {row.total}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
