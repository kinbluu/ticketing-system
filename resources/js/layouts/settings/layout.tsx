import { Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    Monitor,
    ShieldCheck,
    Timer,
    UserRound,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { edit as editSla } from '@/routes/sla';

const settings = {
    'settings/profile': {
        title: 'Profil',
        description:
            'Kelola nama lengkap dan email yang digunakan untuk akun kerja.',
        href: edit(),
        icon: UserRound,
    },
    'settings/security': {
        title: 'Keamanan',
        description: 'Kelola kata sandi dan perlindungan akun.',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    'settings/appearance': {
        title: 'Tampilan',
        description: 'Pilih tema untuk sesi Helpdesk Internal.',
        href: editAppearance(),
        icon: Monitor,
    },
    'settings/sla': {
        title: 'Target SLA',
        description:
            'Atur target respons dan penyelesaian untuk tiap prioritas.',
        href: editSla(),
        icon: Timer,
    },
};

export default function SettingsLayout({ children }: PropsWithChildren) {
    const {
        component,
        props: { auth },
    } = usePage();
    const initials = useInitials();
    const current = settings[component as keyof typeof settings];
    const isProfile = component === 'settings/profile';
    const isAdmin = String(auth.user.role) === 'admin';
    const entries = Object.entries(settings).filter(
        ([page]) => page !== 'settings/sla' || isAdmin,
    );

    return (
        <div className="mx-auto grid w-full max-w-[1200px] gap-6 md:px-2">
            <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="grid gap-1.5">
                    <h1 className="text-2xl leading-tight tracking-tight md:text-[32px]">
                        {current.title}
                    </h1>
                    <p className="text-[15px] leading-5 text-muted-foreground md:text-[13px]">
                        {current.description}
                    </p>
                </div>
                {!isProfile && (
                    <Link
                        href={edit()}
                        className="inline-flex min-h-11 items-center text-sm text-accent-foreground hover:underline md:min-h-9 md:text-[13px]"
                    >
                        Kembali ke profil
                    </Link>
                )}
            </header>
            {isProfile ? (
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
                    <div className="grid min-w-0 gap-4">{children}</div>
                    <aside className="grid gap-4">
                        <div className="flex items-center gap-3 rounded-3xl bg-sky-100 p-5 md:p-6 dark:bg-sky-950">
                            <span
                                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-card text-sm text-accent-foreground"
                                aria-hidden="true"
                            >
                                {initials(auth.user.name)}
                            </span>
                            <div className="min-w-0">
                                <p className="text-base leading-6 wrap-break-word">
                                    {auth.user.name}
                                </p>
                                <p className="text-sm wrap-break-word text-muted-foreground">
                                    {auth.user.email}
                                </p>
                            </div>
                        </div>
                        <nav
                            aria-label="Pengaturan akun"
                            className="grid gap-2 rounded-3xl p-5 helpdesk-surface"
                        >
                            <h2 className="mb-1 text-base leading-6">
                                Pengaturan akun
                            </h2>
                            {entries.map(
                                ([page, { title, href, icon: Icon }]) => (
                                    <Link
                                        key={page}
                                        href={href}
                                        aria-current={
                                            page === component
                                                ? 'page'
                                                : undefined
                                        }
                                        className={cn(
                                            'flex min-h-11 items-center gap-2 rounded-xl bg-muted px-2 text-[15px] hover:bg-accent md:min-h-9 md:text-[13px]',
                                            page === component &&
                                                'bg-accent text-accent-foreground',
                                        )}
                                    >
                                        <Icon className="size-7 shrink-0 rounded-lg bg-card p-1.5 text-muted-foreground" />
                                        {title}
                                        <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                                    </Link>
                                ),
                            )}
                        </nav>
                    </aside>
                </div>
            ) : (
                children
            )}
        </div>
    );
}
