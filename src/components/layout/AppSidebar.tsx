'use client';

import * as React from 'react';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarMenuSub, 
  SidebarMenuSubButton, 
  SidebarMenuSubItem,
  SidebarGroup,
  SidebarGroupLabel
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/useAuth';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UpgradePlanSheet } from '@/components/features/tenant/billing/UpgradePlanSheet';
import { Zap, LogOut, LayoutDashboard, Store, Settings, Users, Package, ShoppingCart, BarChart3, ShieldCheck, ChevronRight, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NavItem {
  title: string;
  icon: React.ElementType;
  url: string;
  items?: { title: string; url: string }[];
}

const tenantNav: NavItem[] = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    url: '/dashboard',
  },
  {
    title: 'Inventory',
    icon: Package,
    url: '/dashboard/inventory',
    items: [
      { title: 'Products', url: '/dashboard/inventory/products' },
      { title: 'Categories', url: '/dashboard/inventory/categories' },
    ]
  },
  {
    title: 'Sales',
    icon: ShoppingCart,
    url: '/dashboard/sales',
  },
  {
    title: 'POS',
    icon: Calculator,
    url: '/pos',
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    url: '/dashboard/analytics',
  },
  {
    title: 'Team',
    icon: Users,
    url: '/dashboard/team',
  },
  {
    title: 'Settings',
    icon: Settings,
    url: '/dashboard/settings',
  },
];

const adminNav: NavItem[] = [
  {
    title: 'Overview',
    icon: ShieldCheck,
    url: '/hq',
  },
  {
    title: 'Tenants',
    icon: Store,
    url: '/system-admin/tenants',
  },
  {
    title: 'User Management',
    icon: Users,
    url: '/system-admin/users',
  },
  {
    title: 'System Settings',
    icon: Settings,
    url: '/system-admin/settings',
  },
];

export function AppSidebar({ className }: { className?: string }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const isSuperuser = user?.is_superuser;
  const userRole = user?.role?.toUpperCase();
  const isAdmin = userRole === 'ADMIN';
  const [showUpgrade, setShowUpgrade] = React.useState(false);
  
  // Determine base nav items
  let navItems: NavItem[];
  if (isSuperuser || isAdmin) {
    navItems = [...adminNav];
    // For Biashara One Admins, the overview should point to their dashboard
    if (isAdmin) {
      navItems = navItems.map(item => 
        item.title === 'Overview' ? { ...item, url: '/system-admin' } : item
      );
    }
  } else {
    navItems = [...tenantNav];
    // Adjust dashboard link for staff
    if (userRole === 'STAFF') {
      navItems = navItems.map(item => 
        item.title === 'Dashboard' ? { ...item, url: '/staff' } : item
      );
    }
  }

  return (
    <>
      <Sidebar className={className} variant="inset" collapsible="icon">
        <SidebarHeader className="h-16 border-b border-sidebar-border/50 px-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Store className="size-5" />
            </div>
            <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
              <span className="font-semibold tracking-tight">Biashara One Admin</span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                {isSuperuser ? 'System Admin' : isAdmin ? 'Platform Admin' : userRole === 'STAFF' ? 'Staff Portal' : 'Business Suite'}
              </span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="py-6 flex flex-col h-full">
          <SidebarGroup>
            <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 mb-4">
              Navigation
            </SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                    className="h-11 px-4 rounded-xl transition-all duration-300"
                  >
                    <item.icon className="size-5" />
                    <span className="font-medium">{item.title}</span>
                  </SidebarMenuButton>
                  {item.items && item.items.length > 0 && (
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton render={<Link href={subItem.url} />} isActive={pathname === subItem.url}>
                            <span>{subItem.title}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>

          {/* Upgrade Card for Tenants */}
          {(!isSuperuser && !isAdmin && userRole !== 'STAFF') && (
            <div className="mt-auto px-4 pb-4 group-data-[collapsible=icon]:hidden">
              <div className="p-4 rounded-3xl bg-primary/5 border border-primary/10 space-y-4">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Zap className="size-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-foreground">Scale Business</p>
                  <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">
                    Unlock advanced analytics and unlimited inventory items.
                  </p>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => setShowUpgrade(true)}
                  className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 h-10"
                >
                  Upgrade Now
                </Button>
              </div>
            </div>
          )}
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/50 p-4">
          <div className="flex items-center gap-3 px-2 py-4">
            <Avatar className="size-9 border-2 border-background shadow-sm">
              <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                {user?.name?.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold truncate">{user?.name}</span>
              <span className="text-[10px] text-muted-foreground truncate">{user?.email}</span>
            </div>
          </div>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={logout}
                className="h-11 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <LogOut className="size-5" />
                <span className="font-medium">Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <UpgradePlanSheet 
        open={showUpgrade} 
        onOpenChange={setShowUpgrade}
        currentPlanSlug="free" // TODO: Get from real tenant data
      />
    </>
  );
}
