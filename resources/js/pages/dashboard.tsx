import { Head } from '@inertiajs/react';
import { barY, defineChart } from '@tanstack/charts';
import { group } from '@tanstack/charts/group';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { tooltip } from '@tanstack/charts/tooltip';
import { CalendarDays, CircleAlert, CircleCheck, Clock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { ChartSurface } from '@/components/ui/chart';
import { cn } from '@/lib/utils';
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

const cardSurface = 'rounded-3xl p-5 helpdesk-surface md:p-6';
const tileSurface = 'rounded-3xl p-4 helpdesk-surface sm:p-5';
const groupLabel =
    'text-[11px] leading-4 font-medium tracking-[0.08em] text-muted-foreground uppercase';

const seriesColors = [
    'var(--chart-1)',
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
];

function percentOf(value: number, total: number): number {
    return total === 0 ? 0 : Math.round((value / total) * 100);
}

function CountList({ rows, empty }: { rows: CountRow[]; empty: string }) {
    if (rows.length === 0) {
        return (
            <p className="text-sm leading-5 text-muted-foreground">{empty}</p>
        );
    }

    return (
        <ul className="grid gap-1.5">
            {rows.map((row) => (
                <li
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-subtle px-3 py-2"
                >
                    <span className="truncate text-[13px] leading-5">
                        {row.label}
                    </span>
                    <span className="font-mono text-[12px] leading-5 text-muted-foreground">
                        {row.total}
                    </span>
                </li>
            ))}
        </ul>
    );
}

export default function Dashboard({
    stats,
    byStatus,
    byType,
    byPriority,
    workload,
    trend,
}: Props) {
    const today = todayFormatter.format(new Date());
    const overdueShare = percentOf(stats.overdue, stats.open);
    const resolvedShare = percentOf(stats.resolved, stats.total);
    const [chartReady, setChartReady] = useState(false);

    useEffect(() => {
        setChartReady(true);
    }, []);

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

    return (
        <>
            <Head title="Ringkasan" />
            <div className="mx-auto grid w-full max-w-[1200px] gap-4 pb-10 sm:gap-5">
                <header className="grid gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                        <h1 className="text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[32px]">
                            Ringkasan helpdesk
                        </h1>
                        <p className="flex items-center gap-2 font-mono text-[13px] leading-5 text-muted-foreground">
                            <CalendarDays
                                aria-hidden="true"
                                className="size-4"
                            />
                            {today}
                        </p>
                    </div>
                    <p className="text-[15px] leading-[22px] text-muted-foreground">
                        Angka di bawah mengikuti cakupan akses akunmu.
                    </p>
                </header>

                <div className="grid gap-4 sm:gap-5 xl:grid-cols-12">
                    <section
                        className={cn(
                            cardSurface,
                            'flex flex-col gap-4 xl:col-span-8',
                        )}
                    >
                        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
                            <div className="grid gap-1">
                                <p className="flex items-center gap-2 text-[13px] leading-5 text-muted-foreground">
                                    <span
                                        aria-hidden="true"
                                        className="size-2 rounded-full bg-chart-1"
                                    />
                                    Tiket terbuka
                                </p>
                                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                    <span className="text-[36px] leading-none font-medium tracking-tight">
                                        {stats.open}
                                    </span>
                                    <span className="text-[13px] leading-5 text-muted-foreground">
                                        dari {stats.total} tiket dalam cakupanmu
                                    </span>
                                </p>
                            </div>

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
                            <div className="min-h-[220px] flex-1 [contain:size]">
                                {chartReady ? (
                                    <ChartSurface
                                        definition={trendChart}
                                        ariaLabel="Tiket masuk dan selesai per hari selama tujuh hari terakhir"
                                        height={220}
                                        initialWidth={600}
                                        className="!h-full"
                                    />
                                ) : (
                                    <div
                                        aria-hidden="true"
                                        className="h-full w-full rounded-2xl bg-subtle motion-safe:animate-pulse"
                                    />
                                )}
                            </div>
                        )}
                    </section>

                    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:col-span-4 xl:grid-cols-2">
                        <section className="grid content-between gap-4 rounded-3xl border border-white/10 bg-anchor p-5 text-on-anchor sm:col-span-2 md:p-6 lg:col-span-1 xl:col-span-2">
                            <div className="flex items-start justify-between gap-3">
                                <div className="grid gap-1">
                                    <p className="flex items-center gap-2 text-[13px] leading-5 text-anchor-muted">
                                        <CircleAlert
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Terlambat SLA
                                    </p>
                                    <p className="text-[36px] leading-none font-medium tracking-tight">
                                        {stats.overdue}
                                    </p>
                                </div>
                                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] leading-4 font-medium text-anchor-muted">
                                    {stats.overdue === 0
                                        ? 'Aman'
                                        : 'Perlu tindak lanjut'}
                                </span>
                            </div>

                            <div className="grid gap-2 rounded-2xl border border-white/10 bg-white/[0.07] p-3.5">
                                <div className="flex items-baseline justify-between gap-3 text-[12px] leading-4">
                                    <span className="text-anchor-muted">
                                        Tiket terbuka lewat tenggat
                                    </span>
                                    <span className="font-mono">
                                        {stats.overdue}/{stats.open}
                                    </span>
                                </div>
                                <div
                                    aria-hidden="true"
                                    className="h-1.5 overflow-hidden rounded-full bg-white/15"
                                >
                                    <div
                                        className="h-full rounded-full bg-white"
                                        style={{ width: `${overdueShare}%` }}
                                    />
                                </div>
                            </div>
                        </section>

                        <section
                            className={cn(tileSurface, 'flex flex-col gap-3')}
                        >
                            <span className="flex size-9 items-center justify-center rounded-2xl bg-info-bg text-info">
                                <Clock aria-hidden="true" className="size-4" />
                            </span>
                            <div className="grid gap-1">
                                <p className="text-[12px] leading-4 text-muted-foreground">
                                    Rata-rata penyelesaian
                                </p>
                                <p className="text-2xl leading-8 font-medium tracking-tight">
                                    {stats.averageResolutionHours === null
                                        ? '—'
                                        : `${stats.averageResolutionHours} jam`}
                                </p>
                            </div>
                            <p className="text-[11px] leading-4 text-muted-foreground">
                                dari {stats.resolved} tiket selesai
                            </p>
                        </section>

                        <section
                            className={cn(tileSurface, 'flex flex-col gap-3')}
                        >
                            <span className="flex size-9 items-center justify-center rounded-2xl bg-success-bg text-success">
                                <CircleCheck
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </span>
                            <div className="grid gap-1">
                                <p className="text-[12px] leading-4 text-muted-foreground">
                                    Selesai
                                </p>
                                <p className="text-2xl leading-8 font-medium tracking-tight">
                                    {stats.resolved}
                                </p>
                            </div>
                            <div className="grid gap-1.5">
                                <div
                                    aria-hidden="true"
                                    className="h-1.5 overflow-hidden rounded-full bg-control"
                                >
                                    <div
                                        className="h-full rounded-full bg-success"
                                        style={{
                                            width: `${resolvedShare}%`,
                                        }}
                                    />
                                </div>
                                <p className="font-mono text-[11px] leading-4 text-muted-foreground">
                                    {resolvedShare}% dari {stats.total} tiket
                                </p>
                            </div>
                        </section>
                    </div>
                </div>

                <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
                    <section
                        className={cn(
                            cardSurface,
                            'grid content-start gap-4 lg:col-span-4',
                        )}
                    >
                        <div className="grid gap-1">
                            <h2 className="text-base leading-6">
                                Tiket per status
                            </h2>
                            <p className="text-[13px] leading-5 text-muted-foreground">
                                Pembagian {stats.total} tiket menurut status
                            </p>
                        </div>

                        {byStatus.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Belum ada tiket untuk dihitung.
                            </p>
                        ) : (
                            <>
                                <div
                                    aria-hidden="true"
                                    className="flex h-3 gap-1 overflow-hidden rounded-full bg-control p-0.5"
                                >
                                    {byStatus.map((row, index) => (
                                        <span
                                            key={row.label}
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${(row.total / stats.total) * 100}%`,
                                                backgroundColor:
                                                    seriesColors[
                                                        index %
                                                            seriesColors.length
                                                    ],
                                            }}
                                        />
                                    ))}
                                </div>

                                <ul className="grid gap-1.5">
                                    {byStatus.map((row, index) => (
                                        <li
                                            key={row.label}
                                            className="flex items-center justify-between gap-3 rounded-2xl bg-subtle px-3 py-2"
                                        >
                                            <span className="flex min-w-0 items-center gap-2">
                                                <span
                                                    aria-hidden="true"
                                                    className="size-2.5 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            seriesColors[
                                                                index %
                                                                    seriesColors.length
                                                            ],
                                                    }}
                                                />
                                                <span className="truncate text-[13px] leading-5">
                                                    {row.label}
                                                </span>
                                            </span>
                                            <span className="flex shrink-0 items-baseline gap-2">
                                                <span className="font-mono text-[12px] leading-5 text-muted-foreground">
                                                    {row.total}
                                                </span>
                                                <span className="font-mono text-[12px] leading-5 font-medium">
                                                    {percentOf(
                                                        row.total,
                                                        stats.total,
                                                    )}
                                                    %
                                                </span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </section>

                    <section
                        className={cn(
                            cardSurface,
                            'grid content-start gap-4 lg:col-span-4',
                        )}
                    >
                        <div className="grid gap-1">
                            <h2 className="text-base leading-6">
                                Beban kerja agent
                            </h2>
                            <p className="text-[13px] leading-5 text-muted-foreground">
                                {stats.open} tiket terbuka dibagi per pemegang
                            </p>
                        </div>

                        {workload.length === 0 ? (
                            <p className="text-sm leading-5 text-muted-foreground">
                                Tidak ada tiket terbuka yang ditugaskan.
                            </p>
                        ) : (
                            <ul className="grid gap-3">
                                {workload.map((row) => (
                                    <li key={row.name} className="grid gap-1.5">
                                        <div className="flex items-baseline justify-between gap-3 text-[13px] leading-5">
                                            <span className="truncate">
                                                {row.name}
                                            </span>
                                            <span className="font-mono text-[12px] leading-5 text-muted-foreground">
                                                {row.total}
                                            </span>
                                        </div>
                                        <div
                                            aria-hidden="true"
                                            className="h-1.5 overflow-hidden rounded-full bg-control"
                                        >
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{
                                                    width: `${percentOf(
                                                        row.total,
                                                        stats.open,
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section
                        className={cn(
                            cardSurface,
                            'grid content-start gap-4 md:col-span-2 lg:col-span-4',
                        )}
                    >
                        <div className="grid gap-1">
                            <h2 className="text-base leading-6">
                                Jenis dan prioritas
                            </h2>
                            <p className="text-[13px] leading-5 text-muted-foreground">
                                Komposisi tiket dalam cakupanmu
                            </p>
                        </div>

                        <div className="grid gap-4">
                            <div className="grid gap-2">
                                <h3 className={groupLabel}>Jenis</h3>
                                <CountList
                                    rows={byType}
                                    empty="Belum ada tiket."
                                />
                            </div>
                            <div className="grid gap-2">
                                <h3 className={groupLabel}>Prioritas</h3>
                                <CountList
                                    rows={byPriority}
                                    empty="Belum ada tiket."
                                />
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
