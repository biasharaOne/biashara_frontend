'use client';

import * as React from 'react';
import {
  Activity,
  BarChart3,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Store,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { Link, usePathname } from '@/i18n/routing';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { useSystemHealth } from '@/hooks/useSystemHealth';
import { useTenants } from '@/hooks/useTenants';

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  badgeTone?: 'danger' | 'success';
}

interface NavSection {
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function NavGroups() {
  const t = useTranslations('SystemAdminSidebar');
  const pathname = usePathname();
  const isMounted = React.useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const { data: healthData } = useSystemHealth({ enabled: isMounted });
  const { data: logData } = useAuditLogs({ page: 1 }, { enabled: isMounted });
  const { data: tenantData } = useTenants({ page: 1 }, { enabled: isMounted });

  const criticalCount =
    isMounted && logData
      ? logData.results.filter((log) => log.severity === 'CRITICAL').length
      : 0;
  const warningCount =
    isMounted && logData
      ? logData.results.filter((log) => log.severity === 'WARNING').length
      : 0;

  const sections: NavSection[] = [
    {
      label: t('operations'),
      icon: Store,
      items: [
        {
          label: t('tenants'),
          href: '/system-admin/tenants',
          badge: isMounted && tenantData?.count ? String(tenantData.count) : undefined,
        },
        { label: t('users'), href: '/system-admin/users' },
      ],
    },
    {
      label: t('financials'),
      icon: CreditCard,
      items: [
        { label: t('plans'), href: '/system-admin/billing/plans' },
        { label: t('subscriptions'), href: '/system-admin/billing/subscriptions' },
      ],
    },
    {
      label: t('system'),
      icon: Activity,
      items: [
        {
          label: t('health'),
          href: '/system-admin/system/health',
          badge: healthData ? (healthData.status === 'healthy' ? 'OK' : 'DEG') : undefined,
          badgeTone: healthData?.status === 'healthy' ? 'success' : 'danger',
        },
        {
          label: t('logs'),
          href: '/system-admin/system/logs',
          badge:
            criticalCount > 0 ? 'CRIT' : warningCount > 0 ? 'WARN' : undefined,
          badgeTone: criticalCount > 0 ? 'danger' : undefined,
        },
        { label: 'Platform settings', href: '/system-admin/settings' },
      ],
    },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <SidebarGroup className="p-0">
      <SidebarGroupLabel className="mb-1 px-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70 group-data-[collapsible=icon]:hidden">
        Platform
      </SidebarGroupLabel>
      <SidebarMenu className="gap-0.5">
        <SidebarMenuItem>
          <SidebarMenuButton
            render={<Link href="/system-admin" />}
            isActive={pathname === '/system-admin'}
            className="h-8 rounded-md px-2 text-xs font-medium"
            tooltip={t('overview')}
          >
            <LayoutDashboard className="size-4" />
            <span>{t('overview')}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton
            render={<Link href="/system-admin/analytics" />}
            isActive={isActive('/system-admin/analytics')}
            className="h-8 rounded-md px-2 text-xs font-medium"
            tooltip="Analytics"
          >
            <BarChart3 className="size-4" />
            <span>Analytics</span>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {sections.map((section) => {
          const sectionActive = section.items.some((item) => isActive(item.href));
          const Icon = section.icon;

          return (
            <Collapsible
              key={section.label}
              defaultOpen={sectionActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    isActive={sectionActive}
                    className="h-8 rounded-md px-2 text-xs font-medium"
                    tooltip={section.label}
                  >
                    <Icon className="size-4" />
                    <span className="truncate">{section.label}</span>
                    <ChevronRight className="ml-auto size-3.5 text-muted-foreground transition-transform group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                  <SidebarMenuSub className="my-0.5 ml-3.5 border-l border-sidebar-border/60 pl-2">
                    {section.items.map((item) => (
                      <SidebarMenuSubItem key={item.href}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={isActive(item.href)}
                          className="h-7 rounded-md text-xs"
                        >
                          <Link href={item.href} className="flex items-center gap-2">
                            <span className="truncate">{item.label}</span>
                            {item.badge && (
                              <span
                                className={
                                  item.badgeTone === 'danger'
                                    ? 'ml-auto text-[9px] text-destructive'
                                    : item.badgeTone === 'success'
                                      ? 'ml-auto text-[9px] text-emerald-700 dark:text-emerald-400'
                                      : 'ml-auto text-[9px] text-muted-foreground'
                                }
                              >
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
