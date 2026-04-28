'use client';

import * as React from 'react';
import { 
  ChevronsUpDown, 
  Sparkles, 
  BadgeCheck, 
  CreditCard, 
  Bell, 
  LogOut 
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  useSidebar 
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

export function NavUser({
  user,
  logout,
}: {
  user: any;
  logout: () => void;
}) {
  const t = useTranslations('SystemAdminSidebar');
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground rounded-xl h-12 px-3 transition-all duration-300 hover:bg-sidebar-accent/50"
              />
            }
          >
            <Avatar className="h-9 w-9 rounded-xl border border-sidebar-border/50 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs font-bold rounded-xl">
                {user?.name?.substring(0, 2).toUpperCase() || 'SA'}
              </AvatarFallback>
            </Avatar>

            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden truncate ml-1">
              <span className="truncate font-semibold text-sidebar-foreground">{user?.name || 'System Admin'}</span>
              <span className="truncate text-xs text-sidebar-foreground/60">{user?.email}</span>
            </div>
            <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden text-sidebar-foreground/50 transition-colors group-hover:text-sidebar-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-xl bg-sidebar border-sidebar-border shadow-xl z-50"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-3 px-2.5 py-2 text-left text-sm">
                  <Avatar className="h-9 w-9 rounded-xl">
                    <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs font-bold rounded-xl">
                      {user?.name?.substring(0, 2).toUpperCase() || 'SA'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="grid flex-1 text-left text-sm leading-tight truncate">
                    <span className="truncate font-semibold text-sidebar-foreground">{user?.name || 'System Admin'}</span>
                    <span className="truncate text-xs text-sidebar-foreground/60">{user?.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-sidebar-border/50" />
            <DropdownMenuGroup>
              <DropdownMenuItem className="gap-2.5 p-2.5 rounded-lg cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <Sparkles className="size-4 text-sidebar-foreground/70" />
                <span className="text-sidebar-foreground font-medium">{t('upgrade')}</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-sidebar-border/50" />
            <DropdownMenuGroup>
              <DropdownMenuItem className="gap-2.5 p-2.5 rounded-lg cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <BadgeCheck className="size-4 text-sidebar-foreground/70" />
                <span className="text-sidebar-foreground font-medium">{t('account')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2.5 p-2.5 rounded-lg cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <CreditCard className="size-4 text-sidebar-foreground/70" />
                <span className="text-sidebar-foreground font-medium">{t('billing')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2.5 p-2.5 rounded-lg cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors">
                <Bell className="size-4 text-sidebar-foreground/70" />
                <span className="text-sidebar-foreground font-medium">{t('notifications')}</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-sidebar-border/50" />
            <DropdownMenuGroup>
              <DropdownMenuItem 
                onClick={logout} 
                className="gap-2.5 p-2.5 rounded-lg cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10 transition-colors"
              >
                <LogOut className="size-4" />
                <span className="font-semibold">{t('signOut')}</span>
              </DropdownMenuItem>

            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
