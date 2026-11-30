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
import { Zap, LogOut, LayoutDashboard, Store, Settings, Users, Package, ShoppingCart, BarChart3, ShieldCheck, ChevronRight, Calculator, User, ChevronsUpDown, Warehouse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { useTheme } from 'next-themes';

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
      { title: 'Stock', url: '/dashboard/inventory/stock' },
      { title: 'Locations', url: '/dashboard/inventory/locations' },
      { title: 'Movements', url: '/dashboard/inventory/movements' },
    ]
  },
  {
    title: 'Warehouse',
    icon: Warehouse,
    url: '/dashboard/warehouse',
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
  const { resolvedTheme } = useTheme();
  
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
        <SidebarHeader className="h-16 border-b border-sidebar-border/50 px-4 flex justify-center">
          {/* Left: Logo & Brand */}
          <div className="flex items-center gap-2 overflow-hidden">
            <Link href="/" className="flex items-center gap-3 w-full">
              {/* Light Mode Logo */}
              <Image 
                src="/logos/BIASHARA_ONE_BLACK.png"
                alt="Biashara One Logo" 
                width={48} 
                height={48} 
                className="object-contain w-8 h-8 shrink-0 dark:hidden"
              />
              {/* Dark Mode Logo */}
              <Image 
                src="/logos/BIASHARA_ONE_WHITE.png"
                alt="Biashara One Logo" 
                width={48} 
                height={48} 
                className="object-contain w-8 h-8 shrink-0 hidden dark:block"
              />
              
              <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden transition-all duration-300">
                <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white truncate">
                  Biashara One
                </span>
              </div>
            </Link>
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
                    asChild
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                    className="h-11 px-4 rounded-xl transition-all duration-300"
                  >
                    <Link href={item.url}>
                      <item.icon className="size-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.items && item.items.length > 0 && (
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
                            <Link href={subItem.url}>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/50 p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton 
                    size="lg" 
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground h-14 rounded-xl"
                  >
                    <Avatar className="size-8 border-2 border-background shadow-sm rounded-lg">
                      <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold rounded-lg">
                        {user?.name?.substring(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight ml-1">
                      <span className="truncate font-semibold">{user?.name}</span>
                      <span className="truncate text-[10px] text-muted-foreground">{user?.email}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-xl shadow-lg border-sidebar-border/50" 
                  side="right" 
                  align="end" 
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-3 px-3 py-3 text-left text-sm bg-muted/30">
                      <Avatar className="size-8 rounded-lg shadow-sm">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold rounded-lg">
                          {user?.name?.substring(0, 2).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">{user?.name}</span>
                        <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="rounded-lg m-1 cursor-pointer">
                      <Link href="/dashboard/settings#personal" className="flex items-center w-full">
                        <User className="mr-2 size-4" />
                        <span>View Profile</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={logout} 
                    className="text-red-500 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/30 rounded-lg m-1 cursor-pointer"
                  >
                    <LogOut className="mr-2 size-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </>
  );
}
