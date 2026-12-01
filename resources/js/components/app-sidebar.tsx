import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Boxes,
    Inbox,
    LayoutGrid,
    LogOut,
    SlidersHorizontal,
    Ticket,
    UserRound,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { dashboard, logout } from '@/routes';
import { index as assets } from '@/routes/assets';
import { index as reports } from '@/routes/reports';
import { edit } from '@/routes/profile';
import { index as tickets, mine } from '@/routes/tickets';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    { title: 'Ringkasan', href: dashboard(), icon: LayoutGrid },
    { title: 'Tiket saya', href: mine(), icon: Inbox },
    { title: 'Daftar tiket', href: tickets(), icon: Ticket },
    { title: 'Inventaris', href: assets(), icon: Boxes },
    { title: 'Laporan', href: reports(), icon: BarChart3 },
    { title: 'Pengaturan', href: edit(), icon: SlidersHorizontal },
];

export function AppSidebar() {
    const cleanup = useMobileNavigation();
    const { setOpenMobile } = useSidebar();
    const page = usePage();
    const isSettings = page.component.startsWith('settings/');
    const isTickets = page.component.startsWith('tickets/');
    const isAssets = page.component.startsWith('assets/');
    const isReports = page.component.startsWith('reports/');
    const isMyTickets = page.url.startsWith('/tickets/mine');
    const closeMobileNavigation = () => setOpenMobile(false);

    return (
        <Sidebar
            collapsible="icon"
            variant="floating"
            className="md:py-3 xl:py-6 [&_[data-sidebar=sidebar]]:rounded-3xl [&_[data-sidebar=sidebar]]:border-0 [&_[data-sidebar=sidebar]]:helpdesk-surface"
        >
            <SidebarHeader className="pb-2 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
                <SidebarMenu className="border-b border-sidebar-border pb-2 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:pb-0">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            tooltip="Helpdesk Internal"
                        >
                            <Link
                                href={dashboard()}
                                onClick={closeMobileNavigation}
                            >
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain
                    items={mainNavItems}
                    currentSection={
                        isSettings
                            ? 'Pengaturan'
                            : isAssets
                              ? 'Inventaris'
                              : isReports
                                ? 'Laporan'
                                : isTickets
                                  ? isMyTickets
                                      ? 'Tiket saya'
                                      : 'Daftar tiket'
                                  : undefined
                    }
                />
            </SidebarContent>
            <SidebarFooter className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
                <SidebarMenu className="border-t border-sidebar-border pt-2 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:pt-0">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip="Profil akun"
                            className="min-h-11 md:min-h-9"
                        >
                            <Link href={edit()} onClick={closeMobileNavigation}>
                                <UserRound />
                                <span>Profil akun</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip="Keluar"
                            className="min-h-11 md:min-h-9"
                        >
                            <Link
                                href={logout()}
                                as="button"
                                onClick={() => {
                                    closeMobileNavigation();
                                    cleanup();
                                    router.flushAll();
                                }}
                                data-test="logout-button"
                            >
                                <LogOut />
                                <span>Keluar</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
