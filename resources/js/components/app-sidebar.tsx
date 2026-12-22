import { Link, usePage } from '@inertiajs/react';
import { Building2, CalendarDays, Inbox, LayoutGrid } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as inquiriesIndex } from '@/routes/inquiries';
import { index as eventsIndex } from '@/routes/events';
import { index as organizationsIndex } from '@/routes/organizations';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dasbor',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const items: NavItem[] =
        auth.user.role === 'platform_owner'
            ? [
                  ...mainNavItems,
                  {
                      title: 'Organisasi',
                      href: organizationsIndex(),
                      icon: Building2,
                  },
                  {
                      title: 'Pesan Masuk',
                      href: inquiriesIndex(),
                      icon: Inbox,
                  },
              ]
            : [
                  ...mainNavItems,
                  {
                      title: 'Acara',
                      href: eventsIndex(),
                      icon: CalendarDays,
                  },
              ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
