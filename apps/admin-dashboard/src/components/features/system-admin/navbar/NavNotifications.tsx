'use client';

import * as React from 'react';
import {
  Activity,
  AlertCircle,
  ArrowUpCircle,
  Bell,
  ChevronRight,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Link } from '@/i18n/routing';
import { usePlatformPulse, type PulseEvent } from '@/hooks/useSubscriptions';

const eventIcons: Record<PulseEvent['event_type'], LucideIcon> = {
  UPGRADE: ArrowUpCircle,
  ALERT: AlertCircle,
  REVENUE: Zap,
  TENANT: Activity,
};

export function getNotificationHref(eventType: PulseEvent['event_type']): string {
  switch (eventType) {
    case 'UPGRADE':
    case 'REVENUE':
      return '/system-admin/billing/subscriptions';
    case 'TENANT':
      return '/system-admin/tenants';
    case 'ALERT':
    default:
      return '/system-admin/system/logs';
  }
}

export function NavNotifications() {
  const t = useTranslations('SystemAdminNavbar');
  const { data: pulseEvents } = usePlatformPulse();
  const [open, setOpen] = React.useState(false);
  const [hasRead, setHasRead] = React.useState(false);
  const [readIds, setReadIds] = React.useState<Record<string, boolean>>({});

  const notifications = pulseEvents?.pulse_events.slice(0, 5) ?? [];
  const unreadCount = hasRead
    ? 0
    : notifications.filter(
        (notification) =>
          !readIds[notification.id] &&
          (notification.priority === 'P0' || notification.priority === 'P1'),
      ).length;

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={t('notifications')}
            title={t('notifications')}
            className="relative size-8 rounded-md border border-transparent text-muted-foreground hover:border-border/60 hover:bg-accent hover:text-foreground"
          />
        }
      >
        <Bell className="size-3.5" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive ring-2 ring-background" />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-2rem)] overflow-hidden rounded-lg border-border/70 p-0 shadow-xl sm:w-80"
      >
        <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold">{t('notifications')}</h2>
            <Badge
              variant="secondary"
              className="h-5 min-w-5 rounded-full px-1.5 text-[10px] font-medium"
            >
              {unreadCount || notifications.length}
            </Badge>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 rounded px-2 text-[10px] font-medium text-muted-foreground"
              onClick={() => setHasRead(true)}
            >
              {t('markAllRead')}
            </Button>
          )}
        </div>

        <div className="max-h-[min(360px,calc(100vh-8rem))] overflow-y-auto p-1.5">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <Bell className="size-5 text-muted-foreground/50" />
              <p className="text-xs text-muted-foreground">{t('noNotifications')}</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const Icon = eventIcons[notification.event_type] ?? Activity;
              const isUnread =
                !hasRead &&
                !readIds[notification.id] &&
                (notification.priority === 'P0' ||
                  notification.priority === 'P1');
              const targetHref = getNotificationHref(notification.event_type);
              const timestamp = new Date(notification.timestamp);
              const timeLabel = Number.isNaN(timestamp.getTime())
                ? ''
                : format(timestamp, 'HH:mm');
              const priorityTone =
                notification.priority === 'P0'
                  ? 'text-destructive bg-destructive/10'
                  : notification.priority === 'P1'
                    ? 'text-amber-700 bg-amber-500/10 dark:text-amber-400'
                    : 'text-muted-foreground bg-muted';

              return (
                <Link
                  key={notification.id}
                  href={targetHref}
                  onClick={() => {
                    setReadIds((prev) => ({ ...prev, [notification.id]: true }));
                    setOpen(false);
                  }}
                  className="group flex items-start gap-2.5 rounded-md px-2 py-2.5 transition-colors hover:bg-accent/60"
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-md ${priorityTone}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-medium text-muted-foreground">
                        {notification.source}
                      </span>
                      <time className="shrink-0 text-[10px] text-muted-foreground">
                        {timeLabel}
                      </time>
                    </div>
                    <p className="line-clamp-2 text-xs leading-5 text-foreground/90 group-hover:text-foreground">
                      {notification.message}
                    </p>
                  </div>
                  <div className="mt-1 flex shrink-0 items-center gap-1">
                    {isUnread && (
                      <span className="size-1.5 rounded-full bg-primary" />
                    )}
                    <ChevronRight className="size-3.5 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </div>
                </Link>
              );
            })
          )}
        </div>

        <div className="border-t border-border/60 p-1.5">
          <Link
            href="/system-admin/system/logs"
            onClick={() => setOpen(false)}
            className="flex h-8 items-center justify-between rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {t('logsDesc')}
            <ChevronRight className="size-3.5" />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
