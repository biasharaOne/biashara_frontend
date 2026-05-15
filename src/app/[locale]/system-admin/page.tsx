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
  Globe,
  Settings,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { 
  useSubscriptionStats, 
  usePlatformPulse,
  PulseEvent
} from '@/hooks/useSubscriptions';
import { useTenants } from '@/hooks/useTenants';
import { Link, useRouter } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function SystemAdminDashboardPage() {
  const t = useTranslations('SystemAdminSidebar');
  const ts = useTranslations('Tenants.stats');
  const router = useRouter();
  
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
      <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-10 w-32 rounded-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-8 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-4 h-96 rounded-2xl" />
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
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      label: ts('total'),
      value: tenantsData?.count || 0,
      trend: stats?.tenant_growth_count || 0,
      icon: Users,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
    },
    {
      label: 'Platform Health',
      value: `${stats?.platform_health_score || 0}%`,
      trend: (stats?.platform_health_score || 0) > 90 ? 0.5 : -1.2,
      icon: Activity,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Growth Velocity',
      value: `+${stats?.tenant_growth_count || 0}`,
      trend: 12.5,
      icon: Zap,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    }
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6 sm:p-10">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <LayoutDashboard className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {t('overview')}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              System-wide monitoring and administrative oversight.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="gap-2 rounded-full shadow-sm bg-background/50 backdrop-blur-sm"
          >
            <RefreshCcw className="size-4" />
            Refresh
          </Button>
          <Link href="/system-admin/settings">
            <Button
              variant="default"
              size="sm"
              className="gap-2 rounded-full shadow-lg transition-all px-6"
            >
              <Settings className="size-4" />
              System Control
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md group"
          >
            <div className="flex items-center gap-4">
              <div className={cn("flex size-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110", kpi.bg, kpi.color)}>
                <kpi.icon className="size-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider truncate">
                  {kpi.label}
                </p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold tracking-tight">
                    {kpi.value}
                  </h3>
                  {kpi.trend !== 0 && (
                    <span className={cn(
                      "text-[10px] font-bold flex items-center",
                      kpi.trend > 0 ? "text-emerald-500" : "text-red-500"
                    )}>
                      {kpi.trend > 0 ? <TrendingUp className="size-3 mr-0.5" /> : <TrendingDown className="size-3 mr-0.5" />}
                      {Math.abs(kpi.trend)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
            <kpi.icon className={cn("absolute -right-4 -bottom-4 size-24 opacity-5 transition-transform group-hover:scale-110", kpi.color)} />
          </motion.div>
        ))}
      </div>

      {/* Narrative Alert */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
        className="rounded-2xl border bg-primary/5 p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Zap className="size-24 text-primary" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-widest bg-primary text-primary-foreground">
                Intelligence
              </Badge>
              <span className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest">
                Latest Platform Analysis
              </span>
            </div>
            <p className="text-xl font-medium text-foreground leading-relaxed max-w-4xl">
              {stats?.status_narrative || "System telemetry is currently within normal operating parameters. Ecosystem resonance is stabilized."}
            </p>
          </div>
          <Button variant="outline" className="rounded-full bg-background/50 hover:bg-background transition-all gap-2">
            Detail Analytics <ArrowRight className="size-4" />
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Action Stream / Pulse */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Zap className="size-5 text-primary" />
              Platform Pulse
            </h2>
            <Button variant="ghost" size="sm" className="text-xs font-bold text-primary gap-1">
              View History <ChevronRight className="size-4" />
            </Button>
          </div>
          
          <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                <AnimatePresence mode="popLayout">
                  {pulseArray.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                      <div className="size-16 rounded-full bg-muted/30 flex items-center justify-center mx-auto">
                        <Clock className="size-8 text-muted-foreground/30" />
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">Ecosystem in Equilibrium</p>
                    </div>
                  ) : (
                    pulseArray.map((event, i) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="group flex items-center justify-between p-6 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "size-12 rounded-xl flex items-center justify-center shrink-0",
                            event.priority === 'P0' ? "bg-red-500/10 text-red-500" : 
                            event.priority === 'P1' ? "bg-orange-500/10 text-orange-500" : "bg-blue-500/10 text-blue-500"
                          )}>
                            {event.event_type === 'UPGRADE' && <ArrowUpCircle className="size-6" />}
                            {event.event_type === 'ALERT' && <ShieldAlert className="size-6" />}
                            {event.event_type === 'REVENUE' && <Zap className="size-6" />}
                            {event.event_type === 'TENANT' && <Activity className="size-6" />}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">
                                {event.source}
                              </span>
                              <span className="size-1 rounded-full bg-border" />
                              <span className="text-[10px] font-bold text-muted-foreground/60">
                                {format(new Date(event.timestamp), 'HH:mm')}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-foreground/90 group-hover:text-primary transition-colors">
                              {event.message}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-all rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-primary/10 hover:text-primary">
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

        {/* Secondary Info / Plan Distribution */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Database className="size-5 text-purple-500" />
              Segmentation
            </h2>
          </div>
          
          <Card className="rounded-2xl border-none shadow-sm bg-card/50 backdrop-blur-sm p-8 space-y-8">
            {stats?.plan_distribution?.map((plan: any) => (
              <div key={plan.plan_id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-foreground/80">{plan.plan_name}</span>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">{plan.count} Nodes</p>
                  </div>
                  <span className="text-sm font-black text-primary">
                    {Math.round((plan.count / (tenantsData?.count || 1)) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-muted/50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(plan.count / (tenantsData?.count || 1)) * 100}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full",
                      plan.plan_name.toLowerCase().includes('pro') ? "bg-indigo-500" :
                      plan.plan_name.toLowerCase().includes('enterprise') ? "bg-purple-500" :
                      "bg-primary"
                    )}
                  />
                </div>
              </div>
            )) || (
              <div className="py-12 text-center text-xs text-muted-foreground italic">
                Awaiting distribution telemetry...
              </div>
            )}
            
            <div className="pt-4 border-t border-border/50">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-muted-foreground">Ecosystem Utilization</span>
                <span className="text-xs font-black text-emerald-500">Optimized</span>
              </div>
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                  Resource allocation across regional nodes is currently within 15% of projected capacity. No scaling actions required.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
