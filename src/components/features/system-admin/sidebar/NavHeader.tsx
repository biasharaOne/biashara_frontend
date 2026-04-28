'use client';

import * as React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { SidebarHeader } from '@/components/ui/sidebar';

export function NavHeader() {
  const t = useTranslations('SystemAdminSidebar');

  return (
    <SidebarHeader className="h-16 border-b border-sidebar-border/50 px-4 flex items-center justify-between bg-sidebar/50 backdrop-blur-xl shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
          <ShieldCheck className="size-5" />
        </div>
        <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">

          <span className="font-semibold tracking-tight text-sidebar-foreground">
            {t('systemAdmin')}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-sidebar-foreground/50 font-bold">
            {t('controlPanel')}
          </span>
        </div>
      </div>
    </SidebarHeader>
  );
}
