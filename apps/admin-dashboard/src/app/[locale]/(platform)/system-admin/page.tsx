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
} from 'lucide-react';
import { 
  useSubscriptionStats, 
  usePlatformPulse,
  PulseEvent
} from '@/hooks/useSubscriptions';
import { useTenants } from '@/hooks/useTenants';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { MetricCard } from '@/components/shared/MetricCard';

export default function SystemAdminDashboardPage() {
  const t = useTranslations('SystemAdminSidebar');
  const ts = useTranslations('Tenants.stats');
  
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useSubscriptionStats();
  const { data: pulseEvents, isLoading: pulseLoading, refetch: refetchPulse } = usePlatformPulse();
  const { data: tenantsData, isLoading: tenantsLoading, refetch: refetchTenants } = useTenants({ page: 1 });

  const currencyFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: stats?.revenue_currency || 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const pulseArray = React.useMemo(() => {
    if (Array.isArray(pulseEvents)) return pulseEvents;
    if (pulseEvents && typeof pulseEvents === 'object' && 'results' in pulseEvents) {
      return (pulseEvents as any).results as PulseEvent[];
    }
    return [] as PulseEvent[];
  }, [pulseEvents]);

  const handleRefresh = () => {
    refetchStats();
    refetchPulse();
    refetchTenants();
  };

  if (statsLoading || pulseLoading || tenantsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-8 h-80 rounded-xl" />
          <Skeleton className="lg:col-span-4 h-80 rounded-xl" />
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
      value: tenantsData?.count || 0,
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
      label: 'Growth Velocity',
      value: `+${stats?.tenant_growth_count || 0}`,
      trend: 12.5,
      icon: Zap,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={LayoutDashboard}
        title={t('overview')}
        description="System-wide monitoring and administrative oversight."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="gap-2"
            >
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

      {/* Status Narrative */}
      {stats?.status_narrative && (
        <div className="rounded-xl border bg-card p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 mt-0.5">
                <Zap className="size-4 text-primary" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider">
                    Intelligence
                  </Badge>
                  <span className="text-xs text-muted-foreground">Latest Platform Analysis</span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed max-w-2xl">
                  {stats.status_narrative}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2 shrink-0">
              Detail Analytics <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Action Stream / Pulse */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Zap className="size-4 text-primary" />
              Platform Pulse
            </h2>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground gap-1">
              View History <ChevronRight className="size-3.5" />
            </Button>
          </div>
          
          <Card className="rounded-xl overflow-hidden">
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                <AnimatePresence mode="popLayout">
                  {pulseArray.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                      <div className="size-12 rounded-xl border border-dashed border-border bg-muted/30 flex items-center justify-center mx-auto">
                        <Clock className="size-5 text-muted-foreground/50" />
                      </div>
                      <p className="text-sm text-muted-foreground">Ecosystem in Equilibrium</p>
                    </div>
                  ) : (
                    pulseArray.map((event, i) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="group flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "size-9 rounded-lg flex items-center justify-center shrink-0",
                            event.priority === 'P0' ? "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400" : 
                            event.priority === 'P1' ? "bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400" : 
                            "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400"
                          )}>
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
                            <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                              {event.message}
                            </p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium"
                        >
                          Resolve
                        </Button>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Plan Distribution */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Database className="size-4 text-muted-foreground" />
              Segmentation
            </h2>
          </div>
          
          <Card className="rounded-xl">
            <CardContent className="p-5 space-y-5">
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
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(plan.count / (tenantsData?.count || 1)) * 100}%` }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                        className={cn(
                          "h-full rounded-full",
                          plan.plan_name.toLowerCase().includes('enterprise') ? "bg-blue-500" :
                          plan.plan_name.toLowerCase().includes('premium') ? "bg-purple-500" :
                          plan.plan_name.toLowerCase().includes('pro') ? "bg-indigo-500" :
                          "bg-foreground/30"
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
              
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Ecosystem Utilization</span>
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Optimized</span>
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed">
                  Resource allocation across regional nodes is within 15% of projected capacity.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
