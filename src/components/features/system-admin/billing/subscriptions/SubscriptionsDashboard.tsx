'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { CreditCard, History, CheckCircle2, AlertCircle, Clock, Search, Zap } from 'lucide-react';
import { useSubscriptions, useUpgradeRequests, useSubscriptionStats } from '@/hooks/useSubscriptions';
import { usePlans } from '@/hooks/usePlans';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SubscriptionTable } from '@/components/features/system-admin/billing/subscriptions/SubscriptionTable';
import { UpgradeRequestsTable } from '@/components/features/system-admin/billing/subscriptions/UpgradeRequestsTable';
import { PageHeader } from '@/components/shared/PageHeader';
import { MetricCard } from '@/components/shared/MetricCard';

export function SubscriptionsDashboard() {
  const t = useTranslations('Subscriptions');
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [planFilter, setPlanFilter] = React.useState<string>('all');
  const [page, setPage] = React.useState(1);
  const [requestsPage, setRequestsPage] = React.useState(1);

  const { plans } = usePlans({ is_active: true });
  const { data: statsData } = useSubscriptionStats();

  const { data: subscriptions, isLoading: isSubsLoading } = useSubscriptions({
    search: search || undefined,
    status: statusFilter === 'all' ? undefined : (statusFilter as any),
    plan: planFilter === 'all' ? undefined : planFilter,
    page,
  });

  const { data: requests, isLoading: isRequestsLoading } = useUpgradeRequests({
    page: requestsPage
  });

  const subsList = Array.isArray(subscriptions) ? subscriptions : (subscriptions?.results || []);
  const requestsList = Array.isArray(requests) ? requests : (requests?.results || []);
  
  // Use the total count from the API response for table results, 
  // but use the dedicated stats endpoint for the top grid
  const totalSubscribers = subscriptions?.count || 0;
  const totalRequests = requests?.count || 0;
  const pendingRequestsCount = requestsList.filter((r: any) => r.status === 'PENDING').length;

  const stats = [
    { 
      label: t('stats.active'), 
      value: statsData?.active_subscribers_total ?? totalSubscribers, 
      icon: CheckCircle2, 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-500/10' 
    },
    { 
      label: t('stats.pending'), 
      value: statsData?.pending_upgrade_requests_total ?? totalRequests, 
      icon: Clock, 
      color: 'text-blue-500', 
      bg: 'bg-blue-500/10' 
    },
    { 
      label: t('stats.pastDue'), 
      value: statsData?.past_due_subscriptions_total ?? 0, 
      icon: AlertCircle, 
      color: 'text-orange-500', 
      bg: 'bg-orange-500/10' 
    },
    { 
      label: 'MRR (Projected)', 
      value: statsData?.monthly_recurring_revenue 
        ? new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: statsData.revenue_currency || 'USD',
            minimumFractionDigits: 3,
            maximumFractionDigits: 3
          }).format(statsData.monthly_recurring_revenue)
        : '---', 
      icon: Zap, 
      color: 'text-primary', 
      bg: 'bg-primary/10' 
    },
    { 
      label: 'Total Revenue (Actual)', 
      value: statsData?.total_revenue_actual 
        ? new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: statsData.revenue_currency || 'USD',
            minimumFractionDigits: 3,
            maximumFractionDigits: 3
          }).format(statsData.total_revenue_actual)
        : '---', 
      icon: CreditCard, 
      color: 'text-indigo-500', 
      bg: 'bg-indigo-500/10' 
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={CreditCard}
        title={t('title')}
        description={t('description')}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat, i) => (
          <MetricCard
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            color={stat.color}
            bg={stat.bg}
            index={i}
          />
        ))}
      </div>

      {/* Main Content */}
      <Tabs defaultValue="active" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <TabsList className="bg-muted/50 p-1 rounded-xl h-11 w-fit">
            <TabsTrigger value="active" className="rounded-lg px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              {t('tabs.active')}
            </TabsTrigger>
            <TabsTrigger value="requests" className="rounded-lg px-6 data-[state=active]:bg-background data-[state=active]:shadow-sm flex gap-2">
              {t('tabs.requests')}
              {pendingRequestsCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-bold animate-pulse">
                  {pendingRequestsCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={(val) => val && setStatusFilter(val)}>
              <SelectTrigger className="w-[140px] h-11 bg-background/50 border-muted-foreground/20 rounded-xl">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-muted-foreground/10">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="TRIALING">Trialing</SelectItem>
                <SelectItem value="PAST_DUE">Past Due</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>

            {/* Plan Filter */}
            <Select value={planFilter} onValueChange={(val) => val && setPlanFilter(val)}>
              <SelectTrigger className="w-[160px] h-11 bg-background/50 border-muted-foreground/20 rounded-xl">
                <SelectValue placeholder="Plan" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-muted-foreground/10">
                <SelectItem value="all">All Plans</SelectItem>
                {plans.map((plan: any) => (
                  <SelectItem key={plan.id} value={plan.slug}>{plan.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Search tenant or plan..." 
                className="pl-9 h-11 bg-background/50 border-muted-foreground/20 rounded-xl"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <TabsContent value="active" className="mt-0">
          <SubscriptionTable 
            subscriptions={subsList} 
            isLoading={isSubsLoading} 
            totalCount={totalSubscribers}
            page={page}
            onPageChange={setPage}
          />
        </TabsContent>

        <TabsContent value="requests" className="mt-0">
          <UpgradeRequestsTable 
            requests={requestsList} 
            isLoading={isRequestsLoading} 
            totalCount={totalRequests}
            page={requestsPage}
            onPageChange={setRequestsPage}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
