import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';

const themes = [
    { value: 'light', label: 'Terang', description: 'Permukaan terang' },
    { value: 'dark', label: 'Gelap', description: 'Permukaan gelap' },
    {
        value: 'system',
        label: 'Sistem',
        description: 'Ikuti pengaturan perangkat',
    },
] as const;

export default function Appearance() {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <>
            <Head title="Tampilan" />
            <div
                className="grid gap-4 lg:grid-cols-3"
                aria-label="Tema"
                role="group"
            >
                {themes.map(({ value, label, description }) => (
                    <section
                        key={value}
                        className="grid gap-3 rounded-3xl p-5 helpdesk-surface md:p-6"
                    >
                        <h2 className="text-lg leading-6">{label}</h2>
                        <div
                            aria-hidden="true"
                            className={cn(
                                'grid h-28 grid-cols-[16%_1fr] overflow-hidden rounded-2xl border border-border',
                                value === 'dark'
                                    ? 'bg-[#191a35]'
                                    : 'bg-[#edf1f6]',
                            )}
                        >
                            <span
                                className={
                                    value === 'dark'
                                        ? 'bg-[#edf1f6]'
                                        : 'bg-[#10182b]'
                                }
                            />
                            <div className="grid grid-cols-2 gap-2 p-3">
                                <span
                                    className={cn(
                                        'col-span-2 h-2 w-1/2 rounded-full',
                                        value === 'dark'
                                            ? 'bg-[#64748b]'
                                            : 'bg-[#dce4ef]',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'rounded',
                                        value === 'dark'
                                            ? 'bg-[#5748e3]'
                                            : 'bg-[#e6ebff]',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'rounded',
                                        value === 'light'
                                            ? 'bg-white'
                                            : 'bg-[#10182b]',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'rounded',
                                        value === 'dark'
                                            ? 'bg-[#10182b]'
                                            : 'bg-white',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'rounded',
                                        value === 'dark'
                                            ? 'bg-[#64748b]'
                                            : 'bg-[#dce4ef]',
                                    )}
                                />
                            </div>
                        </div>
                        <p className="text-[15px] text-muted-foreground md:text-[13px]">
                            {description}
                        </p>
                        <Button
                            variant="secondary"
                            aria-pressed={appearance === value}
                            onClick={() => updateAppearance(value)}
                            className="mt-1 w-full helpdesk-surface aria-pressed:bg-accent aria-pressed:text-accent-foreground md:w-fit"
                        >
                            Pilih {label.toLowerCase()}
                        </Button>
                    </section>
                ))}
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        { title: 'Akun & pengaturan', href: edit() },
        { title: 'Tampilan', href: editAppearance() },
    ],
};
