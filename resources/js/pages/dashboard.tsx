import { Head } from '@inertiajs/react';
import { barY, defineChart } from '@tanstack/charts';
import { group } from '@tanstack/charts/group';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { tooltip } from '@tanstack/charts/tooltip';
import { Activity, CalendarDays, Inbox, TriangleAlert } from 'lucide-react';
import { ChartSurface } from '@/components/ui/chart';
import { dashboard } from '@/routes';

const sections = [
    {
        title: 'Perhatian SLA',
        description: 'Tenggat tiket tampil saat data SLA tersedia.',
        icon: TriangleAlert,
        className: 'bg-[#191a35] text-white md:col-span-2',
        iconClassName: 'bg-white/10 text-white',
        copyClassName: 'text-indigo-100',
    },
    {
        title: 'Antrean prioritas',
        description: 'Tiket yang perlu ditangani akan tampil di sini.',
        icon: Inbox,
        className: 'helpdesk-surface md:col-span-3',
        iconClassName: 'bg-accent text-accent-foreground',
        copyClassName: 'text-muted-foreground',
    },
    {
        title: 'Aktivitas tim',
        description:
            'Penugasan dan perubahan status tiket akan tampil di sini.',
        icon: Activity,
        className: 'helpdesk-surface md:col-span-5',
        iconClassName: 'bg-accent text-accent-foreground',
        copyClassName: 'text-muted-foreground',
    },
];

const ticketTrend = [
    { day: '12 Mei', state: 'Masuk', total: 4 },
    { day: '12 Mei', state: 'Selesai', total: 2 },
    { day: '13 Mei', state: 'Masuk', total: 6 },
    { day: '13 Mei', state: 'Selesai', total: 3 },
    { day: '14 Mei', state: 'Masuk', total: 5 },
    { day: '14 Mei', state: 'Selesai', total: 2 },
    { day: '15 Mei', state: 'Masuk', total: 7 },
    { day: '15 Mei', state: 'Selesai', total: 4 },
    { day: '16 Mei', state: 'Masuk', total: 6 },
    { day: '16 Mei', state: 'Selesai', total: 3 },
    { day: '17 Mei', state: 'Masuk', total: 5 },
    { day: '17 Mei', state: 'Selesai', total: 4 },
    { day: '18 Mei', state: 'Masuk', total: 6 },
    { day: '18 Mei', state: 'Selesai', total: 4 },
];

const trendChart = defineChart({
    marks: [
        barY(ticketTrend, {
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
});

export default function Dashboard() {
    const today = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'full',
        timeZone: 'Asia/Jakarta',
    }).format(new Date());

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
                        Pantau antrean tim dan tangani tiket yang mendesak.
                    </p>
                </header>
                <div className="grid gap-4 md:grid-cols-5">
                    {sections.map(
                        ({
                            title,
                            description,
                            icon: Icon,
                            className,
                            iconClassName,
                            copyClassName,
                        }) => (
                            <section
                                key={title}
                                className={`grid min-h-36 content-start gap-3 rounded-3xl p-5 md:p-6 ${className}`}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-base leading-6">
                                        {title}
                                    </h2>
                                    <Icon
                                        className={`size-8 shrink-0 rounded-lg p-1.5 ${iconClassName}`}
                                    />
                                </div>
                                <p
                                    className={`text-[15px] leading-5 md:text-[13px] ${copyClassName}`}
                                >
                                    {description}
                                </p>
                            </section>
                        ),
                    )}
                </div>
                <section className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <h2 className="text-base leading-6">Tren tiket</h2>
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
                    <ChartSurface
                        definition={trendChart}
                        ariaLabel="Tiket masuk dan selesai per hari pada 12 sampai 18 Mei 2026"
                        height={220}
                    />
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
