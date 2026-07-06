'use client';

import * as React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { NavSearch } from './NavSearch';
import { NavNotifications } from './NavNotifications';
import { NavBreadcrumbs } from './NavBreadcrumbs';

export function SystemAdminNavbar() {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-sidebar-border/30 bg-background/40 px-6 backdrop-blur-xl transition-all duration-300">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="-ml-1 hover:bg-sidebar-accent/50 transition-colors rounded-xl" />
        <div className="h-4 w-px bg-sidebar-border/30 md:block hidden" />
        <NavBreadcrumbs />
      </div>

      <div className="flex items-center gap-4">
        <NavSearch />
        <div className="h-4 w-px bg-sidebar-border/30" />
        <NavNotifications />
        <ThemeToggle />
      </div>
    </header>
  );
}
