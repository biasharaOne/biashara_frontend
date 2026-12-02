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
  SidebarGroupLabel,
  SidebarRail
} from '@/components/ui/sidebar';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useAuth } from '@/hooks/useAuth';
import { Link, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { UpgradePlanSheet } from '@/components/features/tenant/billing/UpgradePlanSheet';
import { 
  LogOut, 
  LayoutDashboard, 
  Store, 
  Settings, 
  Users, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  ShieldCheck, 
  ChevronRight, 
  Calculator, 
  User, 
  ChevronsUpDown, 
  Warehouse,
  CreditCard,
  Building2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SubNavItem {
  title: string;
  url: string;
}

interface NavItem {
  title: string;
  icon: React.ElementType;
  url: string;
  items?: SubNavItem[];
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
      { title: 'Overview', url: '/dashboard/inventory' },
      { title: 'Products', url: '/dashboard/inventory/products' },
      { title: 'Categories', url: '/dashboard/inventory/categories' },
      { title: 'Stock', url: '/dashboard/inventory/stock' },
      { title: 'Adjustments', url: '/dashboard/inventory/adjustments' },
      { title: 'Movements', url: '/dashboard/inventory/movements' },
    ]
  },
  {
    title: 'Warehouse',
    icon: Warehouse,
    url: '/dashboard/warehouse',
    items: [
      { title: 'Overview', url: '/dashboard/warehouse' },
      { title: 'Locations', url: '/dashboard/warehouse/locations' },
      { title: 'Transfers', url: '/dashboard/warehouse/transfers' },
      { title: 'Receipts', url: '/dashboard/warehouse/receipts' },
    ]
  },
  {
    title: 'Sales',
    icon: ShoppingCart,
    url: '/dashboard/sales',
    items: [
      { title: 'Overview', url: '/dashboard/sales' },
      { title: 'Transactions', url: '/dashboard/sales/orders' },
      { title: 'Customers', url: '/dashboard/sales/customers' },
      { title: 'Invoices', url: '/dashboard/sales/invoices' },
      { title: 'Payments', url: '/dashboard/sales/payments' },
    ],
  },
  {
    title: 'POS',
    icon: Calculator,
    url: '/dashboard/pos',
    items: [
      { title: 'Overview & Launch', url: '/dashboard/pos' },
      { title: 'Terminals & Sync', url: '/dashboard/pos/terminals' },
      { title: 'Shifts & Z-Reports', url: '/dashboard/pos/shifts' },
      { title: 'Receipt & Settings', url: '/dashboard/pos/settings' },
    ],
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    url: '/dashboard/analytics',
    items: [
      { title: 'Overview', url: '/dashboard/analytics' },
      { title: 'Sales & Forecasts', url: '/dashboard/analytics/sales' },
      { title: 'Inventory & Stock', url: '/dashboard/analytics/inventory' },
      { title: 'Profit & Finance', url: '/dashboard/analytics/finance' },
      { title: 'Customers & Retention', url: '/dashboard/analytics/customers' },
      { title: 'Staff & Cashiers', url: '/dashboard/analytics/staff' },
    ],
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
  
  // Tenant details
  const tenantName = user?.tenant?.name || 'Biashara Store';
  const planName = user?.tenant?.subdomain ? `@${user.tenant.subdomain}` : 'Store Workspace';
  const tenantInitials = tenantName.slice(0, 2).toUpperCase();

  // Determine base nav items
  let navItems: NavItem[];
  if (isSuperuser || isAdmin) {
    navItems = [...adminNav];
    if (isAdmin) {
      navItems = navItems.map(item => 
        item.title === 'Overview' ? { ...item, url: '/system-admin' } : item
      );
    }
  } else {
    navItems = [...tenantNav];
    if (userRole === 'STAFF') {
      navItems = navItems.map(item => 
        item.title === 'Dashboard' ? { ...item, url: '/staff' } : item
      );
    }
  }

  return (
    <>
      <UpgradePlanSheet 
        open={showUpgrade} 
        onOpenChange={setShowUpgrade}
        currentPlanSlug="free"
      />

      <Sidebar className={cn('border-r border-border/60 bg-sidebar', className)} collapsible="icon">
        {/* Workspace / Store Switcher Header */}
        <SidebarHeader className="border-b border-sidebar-border/40 p-2 group-data-[collapsible=icon]:p-1.5">
          <SidebarMenu>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-11 rounded-md transition-colors group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center"
                  >
                    <div className="flex aspect-square size-8 items-center justify-center rounded bg-primary text-primary-foreground font-semibold text-xs shrink-0">
                      {tenantInitials}
                    </div>
                    <div className="grid flex-1 text-left text-xs leading-tight ml-2 group-data-[collapsible=icon]:hidden">
                      <span className="truncate font-semibold text-sidebar-foreground">{tenantName}</span>
                      <span className="truncate text-[10px] text-muted-foreground">{planName}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-3.5 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-md border-border/60 shadow-md p-1"
                  align="start"
                  side="bottom"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="text-[10px] font-medium text-muted-foreground px-2 py-1 uppercase tracking-wider">
                    Store Workspace
                  </DropdownMenuLabel>
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded bg-accent/40 mb-1">
                    <div className="flex aspect-square size-6 items-center justify-center rounded bg-primary text-primary-foreground font-semibold text-[11px]">
                      {tenantInitials}
                    </div>
                    <div className="grid flex-1 text-left text-xs leading-tight">
                      <span className="truncate font-medium">{tenantName}</span>
                      <span className="truncate text-[10px] text-muted-foreground">{planName}</span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="text-xs cursor-pointer rounded">
                      <Link href="/dashboard/settings" className="flex items-center w-full">
                        <Building2 className="mr-2 size-3.5" />
                        <span>Store Settings</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setShowUpgrade(true)}
                      className="text-xs cursor-pointer rounded"
                    >
                      <CreditCard className="mr-2 size-3.5" />
                      <span>Subscription & Plan</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        {/* Navigation Content */}
        <SidebarContent className="px-2 py-2 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:py-2">
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70 px-2 mb-1 group-data-[collapsible=icon]:hidden">
              Platform
            </SidebarGroupLabel>
            <SidebarMenu>
              {navItems.map((item) => {
                const isExactActive = pathname === item.url;
                const isChildActive = item.items?.some((sub) => pathname.startsWith(sub.url)) ?? false;
                const isActive = isExactActive || isChildActive;

                if (item.items && item.items.length > 0) {
                  return (
                    <Collapsible
                      key={item.title}
                      defaultOpen={isActive}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={isActive}
                            className="text-xs font-medium h-8.5 rounded-md transition-colors"
                          >
                            <item.icon className="size-4 shrink-0" />
                            <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                            <ChevronRight className="ml-auto size-3.5 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                          <SidebarMenuSub className="my-0.5 ml-3.5 border-l border-sidebar-border/60 pl-2">
                            {item.items.map((subItem) => {
                              const isSubActive = subItem.url === item.url
                                ? pathname === subItem.url
                                : pathname === subItem.url || pathname.startsWith(subItem.url + '/');
                              return (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton 
                                    asChild 
                                    isActive={isSubActive}
                                    className="text-xs h-7 rounded-md"
                                  >
                                    <Link href={subItem.url}>
                                      <span className="truncate">{subItem.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url || (item.url !== '/dashboard' && pathname.startsWith(item.url))}
                      className="text-xs font-medium h-8.5 rounded-md transition-colors"
                    >
                      <Link href={item.url} className="flex w-full items-center gap-2">
                        <item.icon className="size-4 shrink-0" />
                        <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        {/* Minimal Footer */}
        <SidebarFooter className="border-t border-sidebar-border/40 p-2 group-data-[collapsible=icon]:p-1.5">
          <SidebarMenu>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton 
                    size="lg" 
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-11 rounded-md transition-colors group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center"
                  >
                    <Avatar className="size-8 rounded-md border border-border/40 shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary text-[11px] font-semibold rounded-md">
                        {user?.name?.substring(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-xs leading-tight ml-2 group-data-[collapsible=icon]:hidden">
                      <span className="truncate font-medium">{user?.name}</span>
                      <span className="truncate text-[10px] text-muted-foreground">{user?.email}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-3.5 text-muted-foreground shrink-0 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-md border-border/60 shadow-md p-1" 
                  side="right" 
                  align="end" 
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-2 font-normal">
                    <div className="flex items-center gap-2 text-left text-xs">
                      <Avatar className="size-7 rounded-md border border-border/40">
                        <AvatarFallback className="bg-primary text-primary-foreground text-[11px] font-semibold rounded-md">
                          {user?.name?.substring(0, 2).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-xs leading-tight">
                        <span className="truncate font-medium">{user?.name}</span>
                        <span className="truncate text-[10px] text-muted-foreground">{user?.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="text-xs cursor-pointer rounded">
                      <Link href="/dashboard/settings#personal" className="flex items-center w-full">
                        <User className="mr-2 size-3.5" />
                        <span>Account Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="text-xs cursor-pointer rounded">
                      <Link href="/dashboard/settings" className="flex items-center w-full">
                        <Settings className="mr-2 size-3.5" />
                        <span>Settings</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={logout} 
                    className="text-xs text-red-500 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/30 cursor-pointer rounded"
                  >
                    <LogOut className="mr-2 size-3.5" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        {/* Drag/Collapse Rail */}
        <SidebarRail />
      </Sidebar>
    </>
  );
}
