'use client';

import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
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
import { cn } from '@/lib/utils';
import type { PlatformAnalyticsResponse } from '@/hooks/usePlatformAnalytics';

interface PlatformAreaChartsProps {
  analytics?: PlatformAnalyticsResponse;
  days: number;
  onDaysChange: (days: number) => void;
  currency: string;
}

const barChartConfig: ChartConfig = {
  platform_gmv: {
    label: 'Platform GMV',
    color: 'hsl(221, 83%, 53%)',
  },
  subscription_revenue: {
    label: 'Subscriptions',
    color: 'hsl(152, 56%, 44%)',
  },
};

const stepAreaChartConfig: ChartConfig = {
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
  const [activeMetric, setActiveMetric] = React.useState<
    'platform_gmv' | 'subscription_revenue'
  >('platform_gmv');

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

  const totals = React.useMemo(
    () => ({
      platform_gmv: series.reduce((sum, item) => sum + item.platform_gmv, 0),
      subscription_revenue: series.reduce(
        (sum, item) => sum + item.subscription_revenue,
        0,
      ),
      orders_count: series.reduce((sum, item) => sum + item.orders_count, 0),
      new_tenants: series.reduce((sum, item) => sum + item.new_tenants, 0),
    }),
    [series],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Bar Chart - Interactive */}
      <Card className="overflow-hidden rounded-xl py-0 lg:col-span-7">
        <CardHeader className="flex flex-col items-stretch border-b border-border/60 p-0! sm:flex-row">
          <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-4">
            <CardTitle className="text-sm font-semibold">
              Revenue &amp; GMV — Interactive
            </CardTitle>
            <CardDescription className="text-xs">
              Daily totals across the last {days} days
            </CardDescription>
          </div>
          <div className="flex">
            {(['platform_gmv', 'subscription_revenue'] as const).map((key) => {
              const isSelected = activeMetric === key;
              return (
                <button
                  key={key}
                  type="button"
                  data-active={isSelected}
                  onClick={() => setActiveMetric(key)}
                  className={cn(
                    'flex flex-1 flex-col justify-center gap-1 border-t border-border/60 px-5 py-3 text-left transition-colors sm:border-l sm:border-t-0 sm:px-6 sm:py-4',
                    isSelected ? 'bg-muted/50' : 'hover:bg-muted/20',
                  )}
                >
                  <span className="text-[11px] text-muted-foreground">
                    {barChartConfig[key].label}
                  </span>
                  <span className="text-base font-bold leading-none tabular-nums text-foreground sm:text-lg">
                    {formatCurrency(totals[key])}
                  </span>
                </button>
              );
            })}
          </div>
        </CardHeader>
        <CardContent className="px-4 py-5 sm:px-6">
          <ChartContainer config={barChartConfig} className="h-[250px] w-full">
            <BarChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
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
                width={48}
                tickFormatter={(v) =>
                  Number(v) >= 1000 ? `${(Number(v) / 1000).toFixed(0)}k` : String(v)
                }
              />
              <ChartTooltip
                cursor={{ fill: 'hsl(var(--muted) / 0.35)' }}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    valueFormatter={(val) => formatCurrency(val)}
                  />
                }
              />
              <Bar
                dataKey={activeMetric}
                fill={`var(--color-${activeMetric})`}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Area Chart - Step */}
      <Card className="rounded-xl lg:col-span-5">
        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border/60 pb-4">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold">
              Orders &amp; Onboarding — Step
            </CardTitle>
            <CardDescription className="text-xs">
              {totals.orders_count.toLocaleString()} orders · {totals.new_tenants} merchants
            </CardDescription>
          </div>
          <Select
            value={String(days)}
            onValueChange={(val) => onDaysChange(Number(val))}
          >
            <SelectTrigger className="h-8 w-[115px] text-xs" aria-label="Select time range">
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
          <ChartContainer config={stepAreaChartConfig} className="h-[250px] w-full">
            <AreaChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillStepOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-orders_count)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-orders_count)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillStepTenants" x1="0" y1="0" x2="0" y2="1">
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
              <YAxis tickLine={false} axisLine={false} width={34} allowDecimals={false} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area
                dataKey="orders_count"
                type="step"
                fill="url(#fillStepOrders)"
                stroke="var(--color-orders_count)"
                strokeWidth={2}
              />
              <Area
                dataKey="new_tenants"
                type="step"
                fill="url(#fillStepTenants)"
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
