import { Breadcrumbs } from '@/components/breadcrumbs';
import { NotificationBell } from '@/components/notification-bell';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-10 mx-auto flex min-h-[60px] w-full max-w-[1200px] shrink-0 items-center gap-2 rounded-2xl px-3 helpdesk-surface md:static md:min-h-[72px] md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger
                    className="size-11 rounded-xl bg-muted text-muted-foreground md:size-9"
                    aria-label="Buka atau tutup navigasi"
                />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <NotificationBell />
        </header>
    );
}
