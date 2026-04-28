'use client';

import * as React from 'react';
import { Bell, AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

export function NavNotifications() {
  const t = useTranslations('SystemAdminNavbar');
  const [unreadCount, setUnreadCount] = React.useState(2);

  const notifications = [
    {
      id: 1,
      text: "Tenant 'Shopify-Clone' subscription failed",
      type: 'error',
      time: '5m ago',
    },
    {
      id: 2,
      text: "System health check passed with 99.8% uptime",
      type: 'success',
      time: '1h ago',
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-9 rounded-xl border border-border/10 bg-background/40 backdrop-blur-md hover:bg-background/80 transition-all duration-300"
          />
        }
      >
        <Bell className="size-5 text-muted-foreground transition-colors hover:text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-80 rounded-xl bg-sidebar border-sidebar-border shadow-xl z-50 p-1"
        align="end"
        sideOffset={8}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-sidebar-foreground">
            <span>{t('notifications')}</span>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                className="h-auto p-0 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-transparent"
                onClick={() => setUnreadCount(0)}
              >
                {t('markAllRead')}
              </Button>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-sidebar-border/50" />
        
        {unreadCount === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            {t('noNotifications')}
          </div>
        ) : (
          <DropdownMenuGroup>
            {notifications.map((notif) => (
              <DropdownMenuItem
                key={notif.id}
                className="flex flex-col items-start gap-1 p-3 rounded-lg cursor-pointer hover:bg-sidebar-accent transition-colors"
              >
                <div className="flex items-center gap-2 w-full">
                  {notif.type === 'error' ? (
                    <AlertCircle className="size-4 text-red-500 shrink-0" />
                  ) : (
                    <CheckCircle className="size-4 text-emerald-500 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-sidebar-foreground line-clamp-1">
                    {notif.text}
                  </span>
                </div>
                <span className="text-[10px] text-sidebar-foreground/40 pl-6">
                  {notif.time}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
