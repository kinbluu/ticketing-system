import { Head } from '@inertiajs/react';
import { Activity, CalendarDays, Inbox, TriangleAlert } from 'lucide-react';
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
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Ringkasan', href: dashboard() }],
};
