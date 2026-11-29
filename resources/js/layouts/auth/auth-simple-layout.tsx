import { usePage } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';
import HelpdeskMark from '@/components/helpdesk-mark';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const { component, props } = usePage();
    const resetLinkSent =
        component === 'auth/forgot-password' && Boolean(props.status);
    const isDark = resolvedAppearance === 'dark';

    return (
        <main className="relative flex min-h-svh flex-col items-center justify-center bg-background px-5 py-20">
            <Button
                variant="secondary"
                size="icon"
                className="absolute top-5 right-5 size-11 rounded-full helpdesk-surface md:size-9"
                aria-label={
                    isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap'
                }
                onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
            >
                {isDark ? <Sun /> : <Moon />}
            </Button>
            <section className="grid w-full max-w-[400px] gap-8 rounded-3xl p-6 helpdesk-surface md:p-9">
                <header className="grid justify-items-center gap-3 text-center">
                    <HelpdeskMark className="size-10 rounded-[14px] text-xl" />
                    <div className="grid gap-1">
                        <h1 className="text-xl leading-7 tracking-tight">
                            {resetLinkSent ? 'Periksa email kantor' : title}
                        </h1>
                        <p className="text-[15px] leading-5 text-muted-foreground md:text-[13px]">
                            {resetLinkSent
                                ? 'Buka tautan di email untuk mengatur kata sandi baru.'
                                : description}
                        </p>
                    </div>
                </header>
                {children}
            </section>
        </main>
    );
}
