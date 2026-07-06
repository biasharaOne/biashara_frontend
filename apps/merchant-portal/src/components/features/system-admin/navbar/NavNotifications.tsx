'use client';

import * as React from 'react';
import { 
  Bell, 
  AlertCircle, 
  CheckCircle, 
  ShieldAlert, 
  Zap, 
  ArrowUpCircle, 
  Activity,
  ChevronRight,
  MoreHorizontal,
  Circle
} from 'lucide-react';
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
import { usePlatformPulse } from '@/hooks/useSubscriptions';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export function NavNotifications() {
  const t = useTranslations('SystemAdminNavbar');
  const { data: pulseEvents } = usePlatformPulse();
  const [hasRead, setHasRead] = React.useState(false);

  // Take the latest 5 events for notifications
  const notifications = React.useMemo(() => {
    const raw = Array.isArray(pulseEvents) ? pulseEvents : (pulseEvents as any)?.results || [];
    return raw.slice(0, 5);
  }, [pulseEvents]);

  const unreadCount = hasRead ? 0 : notifications.filter((n: any) => n.priority === 'P0' || n.priority === 'P1').length;

  return (
    <DropdownMenu onOpenChange={(open) => open && setHasRead(true)}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-10 rounded-xl border border-border/30 bg-background/50 backdrop-blur-xl hover:bg-accent/50 transition-all duration-300 group"
          />
        }
      >
        <Bell className="size-5 text-muted-foreground group-hover:text-foreground transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[380px] rounded-2xl bg-popover/95 border-border/50 backdrop-blur-2xl shadow-lg z-50 p-2"
        align="end"
        sideOffset={8}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-foreground">Platform Pulse</span>
            <div className="size-1 rounded-full bg-primary animate-pulse" />
          </div>
          <Badge variant="outline" className="rounded-lg border-border/30 text-[9px] font-black text-muted-foreground/60 uppercase">
            {notifications.length} Active
          </Badge>
        </div>

        <DropdownMenuSeparator className="bg-border/50 mx-2" />
        
        <div className="max-h-[400px] overflow-y-auto no-scrollbar py-2">
          {notifications.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Activity className="size-8 text-muted-foreground/20 mx-auto" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">No critical events detected</p>
            </div>
          ) : (
            <div className="space-y-1">
              {notifications.map((notif: any) => (
                <DropdownMenuItem
                  key={notif.id}
                  className="flex flex-col items-start gap-3 p-4 rounded-xl cursor-pointer hover:bg-accent/50 transition-colors group focus:bg-accent/50 border border-transparent hover:border-border/20"
                >
                  <div className="flex items-start gap-4 w-full">
                    <div className={cn(
                      "size-9 rounded-lg flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:rotate-6",
                      notif.priority === 'P0' ? "bg-red-500/10 text-red-500" : 
                      notif.priority === 'P1' ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500"
                    )}>
                      {notif.event_type === 'UPGRADE' && <ArrowUpCircle className="size-4" />}
                      {notif.event_type === 'ALERT' && <ShieldAlert className="size-4" />}
                      {notif.event_type === 'REVENUE' && <Zap className="size-4" />}
                      {notif.event_type === 'TENANT' && <Activity className="size-4" />}
                    </div>
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 truncate">
                          {notif.source}
                        </span>
                        <span className="text-[9px] font-medium text-muted-foreground/40 shrink-0">
                          {format(new Date(notif.timestamp), 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-foreground/80 leading-relaxed line-clamp-2 group-hover:text-foreground transition-colors">
                        {notif.message}
                      </p>
                    </div>
                    {notif.priority === 'P0' && (
                      <Circle className="size-1.5 fill-red-500 text-red-500 mt-1 shrink-0" />
                    )}
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </div>

        <DropdownMenuSeparator className="bg-border/50 mx-2" />
        
        <div className="p-2">
          <Button variant="ghost" className="w-full h-10 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 hover:text-foreground hover:bg-accent/50 group">
            View All Events <ChevronRight className="size-3 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
