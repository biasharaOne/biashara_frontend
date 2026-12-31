'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Database,
  LayoutDashboard,
  RefreshCcw,
  Settings,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  useSubscriptionStats,
  usePlatformPulse,
  useUpgradeRequests,
  type PulseEvent,
} from '@/hooks/useSubscriptions';
import { useTenants } from '@/hooks/useTenants';
import { usePlatformAnalytics } from '@/hooks/usePlatformAnalytics';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  OverviewKpiCards,
  type OverviewKpiItem,
} from '@/components/features/system-admin/overview/OverviewKpiCards';
import { PlatformAreaCharts } from '@/components/features/system-admin/overview/PlatformAreaCharts';
import { PlatformOverviewTable } from '@/components/features/system-admin/overview/PlatformOverviewTable';
import { getNotificationHref } from '@/components/features/system-admin/navbar/NavNotifications';

export default function SystemAdminDashboardPage() {
  const t = useTranslations('SystemAdminSidebar');
  const ts = useTranslations('Tenants.stats');
  const [days, setDays] = React.useState(30);

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useSubscriptionStats();
  const { data: pulseEvents, isLoading: pulseLoading, refetch: refetchPulse } = usePlatformPulse();
  const { data: tenantsData, isLoading: tenantsLoading, refetch: refetchTenants } = useTenants({ page: 1 });
  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = usePlatformAnalytics(days);
  const { data: upgradeData } = useUpgradeRequests({ page: 1 });

  const currency = stats?.revenue_currency || 'USD';
  const currencyFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const pulseArray = pulseEvents?.pulse_events ?? [];

  const handleRefresh = () => {
    refetchStats();
    refetchPulse();
    refetchTenants();
    refetchAnalytics();
  };

  if (statsLoading || pulseLoading || tenantsLoading || analyticsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  const revDelta = stats?.revenue_delta_percent ?? 0;
  const totalTenants = analytics?.summary?.total_tenants ?? tenantsData?.count ?? 0;
  const activeTenants = analytics?.summary?.active_tenants ?? 0;
  const healthScore = stats?.platform_health_score ?? 0;
  const growthCount = stats?.tenant_growth_count ?? 0;

  const kpiItems: OverviewKpiItem[] = [
    {
      label: 'Monthly Revenue',
      value: currencyFormatter.format(stats?.monthly_recurring_revenue || 0),
      deltaLabel: `${revDelta >= 0 ? '+' : ''}${revDelta.toFixed(1)}%`,
      isPositive: revDelta >= 0,
      headline: revDelta >= 0 ? 'Trending up this month' : 'Revenue dipped this period',
      subtitle: 'Recurring subscription billing',
    },
    {
      label: ts('total'),
      value: totalTenants.toLocaleString(),
      deltaLabel: `+${growthCount}`,
      isPositive: growthCount >= 0,
      headline: `${activeTenants} active organizations`,
      subtitle: 'Registered merchant workspaces',
    },
    {
      label: 'Platform Health',
      value: `${healthScore}%`,
      deltaLabel: healthScore >= 90 ? '+0.5%' : '-1.2%',
      isPositive: healthScore >= 90,
      headline: healthScore >= 90 ? 'Strong system reliability' : 'Degraded nodes detected',
      subtitle: 'API & sync uptime score',
    },
    {
      label: 'Platform GMV',
      value: currencyFormatter.format(analytics?.summary?.total_gmv || 0),
      deltaLabel: `${analytics?.summary?.paid_orders_count ?? 0} orders`,
      isPositive: true,
      headline: 'Processed merchant sales',
      subtitle: 'Cumulative paid POS & order volume',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title={t('overview')}
        description="Platform-wide telemetry, revenue charts, and merchant operations."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2">
              <RefreshCcw className="size-3.5" />
              Refresh
            </Button>
            <Link href="/system-admin/settings">
              <Button variant="default" size="sm" className="gap-2">
                <Settings className="size-3.5" />
                System Control
              </Button>
            </Link>
          </>
        }
      />

      {/* 4 Reference-Style KPI Cards */}
      <OverviewKpiCards items={kpiItems} />

      {/* Interactive Bar Chart + Step Area Chart */}
      <PlatformAreaCharts
        analytics={analytics}
        days={days}
        onDaysChange={setDays}
        currency={currency}
      />

      {/* Reworked Minimalist Intelligence Strip -> /system-admin/analytics */}
      {stats?.status_narrative && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 min-w-0">
            <Sparkles className="size-4 shrink-0 text-muted-foreground" />
            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              <span className="font-medium text-foreground">Platform Intelligence: </span>
              {stats.status_narrative}
            </p>
          </div>
          <Link href="/system-admin/analytics" className="shrink-0">
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              Detail Analytics
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Reworked Platform Pulse + Plan Segmentation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Platform Pulse</h2>
            <Link
              href="/system-admin/system/logs"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              View audit logs <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <Card className="overflow-hidden rounded-xl border-border/80">
            <CardContent className="p-0">
              {pulseArray.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-12 text-center">
                  <Clock className="size-5 text-muted-foreground/50" />
                  <p className="text-xs text-muted-foreground">No recent platform events</p>
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {pulseArray.slice(0, 6).map((event: PulseEvent) => {
                    const targetHref = getNotificationHref(event.event_type);
                    const dotColor =
                      event.priority === 'P0'
                        ? 'bg-destructive'
                        : event.priority === 'P1'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500';
                    return (
                      <Link
                        key={event.id}
                        href={targetHref}
                        className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/30"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={cn('size-2 shrink-0 rounded-full', dotColor)} />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-foreground group-hover:underline">
                              {event.message}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {event.source} · {format(new Date(event.timestamp), 'MMM d, HH:mm')}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground group-hover:text-foreground">
                          {event.event_type === 'ALERT' && <ShieldAlert className="size-3" />}
                          {event.event_type === 'TENANT' && <Activity className="size-3" />}
                          {event.event_type === 'REVENUE' && <Zap className="size-3" />}
                          Open
                          <ArrowUpRight className="size-3" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Plan Segmentation */}
        <div className="space-y-3 lg:col-span-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Database className="size-4 text-muted-foreground" />
            Plan Segmentation
          </h2>

          <Card className="rounded-xl border-border/80">
            <CardContent className="space-y-4 p-5">
              {stats?.plan_distribution?.length ? (
                stats.plan_distribution.map((plan: any) => {
                  const pct = Math.round((plan.count / (totalTenants || 1)) * 100);
                  return (
                    <div key={plan.plan_id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{plan.plan_name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {plan.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No distribution data available
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabbed Platform Data Table (Screenshot 2) */}
      <PlatformOverviewTable
        tenants={tenantsData?.results ?? []}
        topTenants={analytics?.top_tenants ?? []}
        upgradeRequests={upgradeData?.results ?? []}
        currency={currency}
      />
    </div>
  );
}
