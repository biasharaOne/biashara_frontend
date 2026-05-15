'use client';

import * as React from 'react';
import { 
  LayoutDashboard, 
  Store, 
  Users, 
  CreditCard, 
  Receipt, 
  Activity, 
  ShieldCheck,
  Settings
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { useSystemHealth } from '@/hooks/useSystemHealth';
import { useAuditLogs } from '@/hooks/useAuditLogs';
import { useTenants } from '@/hooks/useTenants';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge
} from '@/components/ui/sidebar';

export function NavGroups() {
  const t = useTranslations('SystemAdminSidebar');
  const pathname = usePathname();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const { data: healthData } = useSystemHealth({ enabled: isMounted });
  
  // Fetch latest critical logs to determine badge status
  const { data: logData } = useAuditLogs({ page: 1 }, { enabled: isMounted });

  // Fetch tenant count for dynamic badge
  const { data: tenantData } = useTenants({ page: 1 }, { enabled: isMounted });

  const isHealthy = healthData?.status === 'healthy';
  const healthBadge = isMounted && healthData ? {
    text: isHealthy ? 'OK' : 'DEG',
    variant: (isHealthy ? 'default' : 'destructive') as 'default' | 'destructive' | 'secondary'
  } : undefined;

  const tenantsBadge = isMounted && tenantData?.count ? {
    text: tenantData.count.toString(),
    variant: 'secondary' as const
  } : undefined;

  // Determine Log Badge based on severity of latest records
  const criticalCount = isMounted ? logData?.results.filter(l => l.severity === 'CRITICAL').length || 0 : 0;
  const warningCount = isMounted ? logData?.results.filter(l => l.severity === 'WARNING').length || 0 : 0;

  const logsBadge = criticalCount > 0 
    ? { text: 'CRIT', variant: 'destructive' as const }
    : warningCount > 0
    ? { text: 'WARN', variant: 'secondary' as const }
    : undefined;

  const isItemActive = (itemUrl: string) => {
    if (itemUrl === '/system-admin' && pathname === '/system-admin') {
      return true;
    }
    return pathname.startsWith(itemUrl) && itemUrl !== '/system-admin';
  };

  interface NavItem {
    title: string;
    icon: any;
    url: string;
    badge?: {
      text: string;
      variant: 'default' | 'destructive' | 'secondary';
    };
  }

  interface NavGroup {
    label: string;
    items: NavItem[];
  }

  const groups: NavGroup[] = [
    {
      label: t('dashboard'),
      items: [
        {
          title: t('overview'),
          icon: LayoutDashboard,
          url: '/system-admin',
        },
      ],
    },
    {
      label: t('operations'),
      items: [
        {
          title: t('tenants'),
          icon: Store,
          url: '/system-admin/tenants',
          badge: tenantsBadge,
        },
        {
          title: t('users'),
          icon: Users,
          url: '/system-admin/users',
        },
      ],
    },
    {
      label: t('financials'),
      items: [
        {
          title: t('plans'),
          icon: CreditCard,
          url: '/system-admin/billing/plans',
        },
        {
          title: t('subscriptions'),
          icon: Receipt,
          url: '/system-admin/billing/subscriptions',
          badge: { text: 'New', variant: 'secondary' as const },
        },
      ],
    },
    {
      label: t('system'),
      items: [
        {
          title: t('health'),
          icon: Activity,
          url: '/system-admin/system/health',
          badge: healthBadge,
        },
        {
          title: t('logs'),
          icon: ShieldCheck,
          url: '/system-admin/system/logs',
          badge: logsBadge,
        },
      ],
    },
    {
      label: 'Governance',
      items: [
        {
          title: 'Platform Settings',
          icon: Settings,
          url: '/system-admin/settings',
        },
      ],
    },
  ];


  return (
    <>
      {groups.map((group) => (
        <SidebarGroup key={group.label} className="px-2 py-1">
          <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-sidebar-foreground/40 mb-2">
            {group.label}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => {
                const active = isItemActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      tooltip={item.title}
                      isActive={active}
                      className={cn(
                        "h-11 px-4 rounded-xl transition-all duration-300 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50",
                        active && "bg-sidebar-accent text-sidebar-foreground font-semibold shadow-sm border border-sidebar-border/30"
                      )}
                    >
                      <item.icon 
                        className={cn(
                          "size-5 transition-transform duration-300 text-sidebar-foreground/60", 
                          active && "scale-110 text-sidebar-foreground"
                        )} 
                      />
                      <span className="font-medium">{item.title}</span>
                      {item.badge && (
                        <SidebarMenuBadge 
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full select-none border",
                            item.badge.variant === 'destructive' 
                              ? "bg-red-500/10 text-red-500 border-red-500/20" 
                              : "bg-sidebar-accent text-sidebar-accent-foreground border-sidebar-border/50"
                          )}
                        >
                          {item.badge.text}
                        </SidebarMenuBadge>
                      )}


                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
