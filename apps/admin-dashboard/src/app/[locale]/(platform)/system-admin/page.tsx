'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  Activity,
  Zap,
  Users,
  ShieldAlert,
  TrendingUp,
  LayoutDashboard,
  RefreshCcw,
  ArrowUpCircle,
  Clock,
  ArrowRight,
  Database,
  Settings,
  ChevronRight,
  Store,
} from 'lucide-react';
import {
  useSubscriptionStats,
  usePlatformPulse,
  type PulseEvent,
} from '@/hooks/useSubscriptions';
import { useTenants } from '@/hooks/useTenants';
import { usePlatformAnalytics } from '@/hooks/usePlatformAnalytics';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { MetricCard } from '@/components/shared/MetricCard';
import { PlatformAreaCharts } from '@/components/features/system-admin/overview/PlatformAreaCharts';
import { getNotificationHref } from '@/components/features/system-admin/navbar/NavNotifications';

export default function SystemAdminDashboardPage() {
  const t = useTranslations('SystemAdminSidebar');
  const ts = useTranslations('Tenants.stats');
  const [days, setDays] = React.useState(30);

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useSubscriptionStats();
  const { data: pulseEvents, isLoading: pulseLoading, refetch: refetchPulse } = usePlatformPulse();
  const { data: tenantsData, isLoading: tenantsLoading, refetch: refetchTenants } = useTenants({ page: 1 });
  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = usePlatformAnalytics(days);

  const currencyFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: stats?.revenue_currency || 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Monthly Revenue',
      value: currencyFormatter.format(stats?.monthly_recurring_revenue || 0),
      trend: stats?.revenue_delta_percent || 0,
      icon: TrendingUp,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: ts('total'),
      value: analytics?.summary?.total_tenants ?? tenantsData?.count ?? 0,
      trend: stats?.tenant_growth_count || 0,
      icon: Users,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    },
    {
      label: 'Platform Health',
      value: `${stats?.platform_health_score || 0}%`,
      trend: (stats?.platform_health_score || 0) > 90 ? 0.5 : -1.2,
      icon: Activity,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: 'Platform GMV',
      value: currencyFormatter.format(analytics?.summary?.total_gmv || 0),
      trend: 12.5,
      icon: Zap,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title={t('overview')}
        description="System-wide analytics, revenue telemetry, and administrative oversight."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2">
              <RefreshCcw className="size-4" />
              Refresh
            </Button>
            <Link href="/system-admin/settings">
              <Button variant="default" size="sm" className="gap-2">
                <Settings className="size-4" />
                System Control
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, i) => (
          <MetricCard
            key={kpi.label}
            icon={kpi.icon}
            label={kpi.label}
            value={kpi.value}
            trend={kpi.trend}
            color={kpi.color}
            bg={kpi.bg}
            index={i}
          />
        ))}
      </div>

      {/* Interactive shadcn Area Charts */}
      <PlatformAreaCharts
        analytics={analytics}
        days={days}
        onDaysChange={setDays}
        currency={stats?.revenue_currency || 'USD'}
      />

      {/* Status Narrative */}
      {stats?.status_narrative && (
        <div className="rounded-xl border bg-card p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="size-4 text-primary" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider">
                    Intelligence
                  </Badge>
                  <span className="text-xs text-muted-foreground">Latest Platform Analysis</span>
                </div>
                <p className="max-w-2xl text-sm font-medium leading-relaxed text-foreground">
                  {stats.status_narrative}
                </p>
              </div>
            </div>
            <Link href="/system-admin/system/health">
              <Button variant="outline" size="sm" className="shrink-0 gap-2">
                Detail Analytics <ArrowRight className="size-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Action Stream / Pulse */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Zap className="size-4 text-primary" />
              Platform Pulse
            </h2>
            <Link href="/system-admin/system/logs">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
                View History <ChevronRight className="size-3.5" />
              </Button>
            </Link>
          </div>

          <Card className="overflow-hidden rounded-xl">
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                <AnimatePresence mode="popLayout">
                  {pulseArray.length === 0 ? (
                    <div className="space-y-3 py-16 text-center">
                      <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30">
                        <Clock className="size-5 text-muted-foreground/50" />
                      </div>
                      <p className="text-sm text-muted-foreground">Ecosystem in Equilibrium</p>
                    </div>
                  ) : (
                    pulseArray.map((event: PulseEvent) => {
                      const targetHref = getNotificationHref(event.event_type);
                      return (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="group flex items-center justify-between px-5 py-4 transition-colors hover:bg-muted/30"
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                                event.priority === 'P0'
                                  ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
                                  : event.priority === 'P1'
                                    ? 'bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400'
                                    : 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
                              )}
                            >
                              {event.event_type === 'UPGRADE' && <ArrowUpCircle className="size-4" />}
                              {event.event_type === 'ALERT' && <ShieldAlert className="size-4" />}
                              {event.event_type === 'REVENUE' && <Zap className="size-4" />}
                              {event.event_type === 'TENANT' && <Activity className="size-4" />}
                            </div>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  {event.source}
                                </span>
                                <span className="size-1 rounded-full bg-border" />
                                <span className="text-[10px] text-muted-foreground">
                                  {format(new Date(event.timestamp), 'HH:mm')}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                                {event.message}
                              </p>
                            </div>
                          </div>
                          <Link href={targetHref}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              Open
                            </Button>
                          </Link>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Top Merchants & Plan Segmentation */}
        <div className="space-y-6 lg:col-span-4">
          {/* Top Performing Merchants */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Store className="size-4 text-muted-foreground" />
                Top Merchants
              </h2>
              <Link href="/system-admin/tenants">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground">
                  All
                </Button>
              </Link>
            </div>
            <Card className="rounded-xl">
              <CardContent className="p-4">
                {analytics?.top_tenants?.length ? (
                  <div className="space-y-3">
                    {analytics.top_tenants.map((tenant, idx) => (
                      <div key={tenant.id} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-foreground">
                            {idx + 1}. {tenant.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {tenant.orders_count} paid orders
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-foreground">
                          {currencyFormatter.format(tenant.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    No merchant sales recorded yet
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Plan Segmentation */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Database className="size-4 text-muted-foreground" />
              Segmentation
            </h2>

            <Card className="rounded-xl">
              <CardContent className="space-y-5 p-5">
                {stats?.plan_distribution?.length ? (
                  stats.plan_distribution.map((plan: any) => (
                    <div key={plan.plan_id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-foreground">{plan.plan_name}</span>
                          <p className="text-[10px] text-muted-foreground">{plan.count} tenants</p>
                        </div>
                        <span className="text-sm font-bold text-foreground">
                          {Math.round((plan.count / (tenantsData?.count || 1)) * 100)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(plan.count / (tenantsData?.count || 1)) * 100}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                          className={cn(
                            'h-full rounded-full',
                            plan.plan_name.toLowerCase().includes('enterprise')
                              ? 'bg-blue-500'
                              : plan.plan_name.toLowerCase().includes('premium')
                                ? 'bg-purple-500'
                                : plan.plan_name.toLowerCase().includes('pro')
                                  ? 'bg-indigo-500'
                                  : 'bg-foreground/30',
                          )}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-xs text-muted-foreground">No distribution data available</p>
                  </div>
                )}

                <div className="border-t border-border pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Ecosystem Utilization</span>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Optimized
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                    Resource allocation across regional nodes is within 15% of projected capacity.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
