'use client';

import * as React from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/shared/chart';
import type { PlatformAnalyticsResponse } from '@/hooks/usePlatformAnalytics';

interface PlatformAreaChartsProps {
  analytics?: PlatformAnalyticsResponse;
  days: number;
  onDaysChange: (days: number) => void;
  currency: string;
}

const revenueChartConfig: ChartConfig = {
  platform_gmv: {
    label: 'Platform GMV',
    color: 'hsl(221, 83%, 53%)',
  },
  subscription_revenue: {
    label: 'Subscriptions',
    color: 'hsl(152, 56%, 44%)',
  },
};

const activityChartConfig: ChartConfig = {
  orders_count: {
    label: 'Paid Orders',
    color: 'hsl(262, 83%, 58%)',
  },
  new_tenants: {
    label: 'New Merchants',
    color: 'hsl(35, 92%, 52%)',
  },
};

export function PlatformAreaCharts({
  analytics,
  days,
  onDaysChange,
  currency,
}: PlatformAreaChartsProps) {
  const series = analytics?.series ?? [];

  const formatCurrency = React.useCallback(
    (value: number) =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency || 'USD',
        maximumFractionDigits: 0,
      }).format(value),
    [currency],
  );

  const windowGmv = series.reduce((sum, item) => sum + item.platform_gmv, 0);
  const windowSubs = series.reduce((sum, item) => sum + item.subscription_revenue, 0);
  const windowOrders = series.reduce((sum, item) => sum + item.orders_count, 0);
  const windowTenants = series.reduce((sum, item) => sum + item.new_tenants, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Primary Interactive Gradient Area Chart: Revenue & GMV */}
      <Card className="rounded-xl lg:col-span-7">
        <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold">
              Revenue &amp; Platform GMV
            </CardTitle>
            <CardDescription className="text-xs">
              GMV {formatCurrency(windowGmv)} · Subscriptions {formatCurrency(windowSubs)} ({days}d)
            </CardDescription>
          </div>
          <Select
            value={String(days)}
            onValueChange={(val) => onDaysChange(Number(val))}
          >
            <SelectTrigger className="h-8 w-[125px] text-xs" aria-label="Select time range">
              <SelectValue placeholder="Last 30 days" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="pt-5">
          <ChartContainer config={revenueChartConfig} className="h-[260px] w-full">
            <AreaChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillPlatformGmv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-platform_gmv)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-platform_gmv)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillSubscriptionRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-subscription_revenue)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-subscription_revenue)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={(v) =>
                  Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : String(v)
                }
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    valueFormatter={(val) => formatCurrency(val)}
                  />
                }
              />
              <Area
                dataKey="platform_gmv"
                type="monotone"
                fill="url(#fillPlatformGmv)"
                stroke="var(--color-platform_gmv)"
                strokeWidth={2}
              />
              <Area
                dataKey="subscription_revenue"
                type="monotone"
                fill="url(#fillSubscriptionRev)"
                stroke="var(--color-subscription_revenue)"
                strokeWidth={2}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Secondary Gradient Area Chart: Orders & Merchant Onboarding */}
      <Card className="rounded-xl lg:col-span-5">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold">
              Orders &amp; Merchant Onboarding
            </CardTitle>
            <CardDescription className="text-xs">
              {windowOrders.toLocaleString()} paid orders · {windowTenants} new merchants ({days}d)
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <ChartContainer config={activityChartConfig} className="h-[260px] w-full">
            <AreaChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillOrdersCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-orders_count)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-orders_count)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillNewTenants" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-new_tenants)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-new_tenants)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
              />
              <YAxis tickLine={false} axisLine={false} width={36} allowDecimals={false} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area
                dataKey="orders_count"
                type="monotone"
                fill="url(#fillOrdersCount)"
                stroke="var(--color-orders_count)"
                strokeWidth={2}
              />
              <Area
                dataKey="new_tenants"
                type="monotone"
                fill="url(#fillNewTenants)"
                stroke="var(--color-new_tenants)"
                strokeWidth={2}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
