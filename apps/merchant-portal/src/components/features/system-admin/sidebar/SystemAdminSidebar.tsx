'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarRail 
} from '@/components/ui/sidebar';
import { NavHeader } from './NavHeader';
import { NavGroups } from './NavGroups';
import { NavUser } from './NavUser';

export function SystemAdminSidebar({ className }: { className?: string }) {
  const { user, logout } = useAuth();

  return (
    <Sidebar 
      collapsible="icon" 
      className={`border-r border-sidebar-border/50 bg-sidebar/95 backdrop-blur-xl shadow-xl z-20 ${className}`}
    >
      <NavHeader />

      <SidebarContent className="py-2 gap-4">
        <NavGroups />
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-sidebar-border/50 bg-sidebar/50 shrink-0">
        <NavUser user={user} logout={logout} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
