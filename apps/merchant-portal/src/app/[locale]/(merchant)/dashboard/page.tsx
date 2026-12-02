'use client';

import * as React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
  ShoppingCart,
  BarChart3,
  Package,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useDashboardHome } from '@/hooks/useAnalytics';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const t = useTranslations('DashboardHome');
  const { tenantDetails } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const { data: home, isLoading } = useDashboardHome();

  const currency = home?.currency || baseCurrency;
  const today = home?.today;
  const alerts = home?.alerts;
  const businessName = tenantDetails?.name || user?.tenant?.name || 'Biashara One';

  const chartData = React.useMemo(
    () =>
      (home?.chart_7d || []).map((point) => ({
        ...point,
        label: point.date.slice(5),
      })),
    [home?.chart_7d],
  );

  const revChange = today?.revenue_change_pct ?? 0;
  const revUp = revChange >= 0;
  const stockAlertTotal = (alerts?.low_stock_count ?? 0) + (alerts?.out_of_stock_count ?? 0);

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {businessName}
          </h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <Link href="/dashboard/pos">
              <Calculator className="mr-1.5 h-3.5 w-3.5" />
              {t('openPos')}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/sales/orders">
              <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
              {t('viewSales')}
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/analytics">
              <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
              {t('viewAnalytics')}
            </Link>
          </Button>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('todayRevenue')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {isLoading ? '—' : formatCurrencyAmount(today?.revenue || 0, currency)}
          </p>
          <div className="mt-1 flex items-center gap-1 text-xs">
            <span
              className={cn(
                'inline-flex items-center font-medium',
                revUp ? 'text-emerald-600' : 'text-red-600',
              )}
            >
              {revUp ? (
                <ArrowUpRight className="mr-0.5 h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="mr-0.5 h-3.5 w-3.5" />
              )}
              {revUp ? '+' : ''}
              {revChange}%
            </span>
            <span className="text-muted-foreground">{t('vsYesterday')}</span>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('collectedToday')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {isLoading ? '—' : formatCurrencyAmount(today?.collected || 0, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('creditToday')}:{' '}
            {isLoading ? '—' : formatCurrencyAmount(today?.credit || 0, currency)}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('ordersToday')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {isLoading ? '—' : today?.orders ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('ordersTodayHint')}</p>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('stockAlerts')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {isLoading ? '—' : stockAlertTotal}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('alertsSplit', {
              out: alerts?.out_of_stock_count ?? 0,
              low: alerts?.low_stock_count ?? 0,
            })}
          </p>
        </div>
      </div>

      {/* Main Row: 7-Day Revenue Trend + Recent Sales Feed */}
      <div className="grid gap-4 lg:grid-cols-7">
        <div className="rounded-lg border bg-card p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">{t('trendTitle')}</h2>
              <p className="text-xs text-muted-foreground">{t('trendSub')}</p>
            </div>
            <Link
              href="/dashboard/analytics/sales"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('fullForecast')}
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={72} />
                <Tooltip
                  formatter={(value: unknown) => formatCurrencyAmount(Number(value || 0), currency)}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={t('revenueLabel')}
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">{t('recentSalesTitle')}</h2>
              <p className="text-xs text-muted-foreground">{t('recentSalesSub')}</p>
            </div>
            <Link
              href="/dashboard/sales/orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('seeAll')}
            </Link>
          </div>

          <div className="divide-y">
            {(home?.recent_sales || []).length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                {t('noRecentSales')}
              </div>
            ) : (
              home?.recent_sales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {sale.customer_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sale.cashier} · {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium tabular-nums">
                      {formatCurrencyAmount(sale.amount, currency)}
                    </p>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {sale.status.replace('_', ' ')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Products (7D) + Operational Watchlist */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">{t('topProductsTitle')}</h2>
              <p className="text-xs text-muted-foreground">{t('topProductsSub')}</p>
            </div>
            <Link
              href="/dashboard/analytics"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('viewAnalytics')}
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">{t('productCol')}</th>
                  <th className="py-2 px-2 text-right font-medium">{t('unitsCol')}</th>
                  <th className="py-2 pl-2 text-right font-medium">{t('revenueLabel')}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(home?.top_products_7d || []).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-xs text-muted-foreground">
                      {t('noRecentSales')}
                    </td>
                  </tr>
                ) : (
                  home?.top_products_7d.map((p) => (
                    <tr key={p.name}>
                      <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums text-muted-foreground">
                        {p.units_sold}
                      </td>
                      <td className="py-2.5 pl-2 text-right tabular-nums font-medium">
                        {formatCurrencyAmount(p.revenue, currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <div className="mb-3">
            <h2 className="text-sm font-medium">{t('watchlistTitle')}</h2>
            <p className="text-xs text-muted-foreground">{t('watchlistSub')}</p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{t('customerDebtLabel')}</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums text-amber-600">
                  {isLoading
                    ? '—'
                    : formatCurrencyAmount(alerts?.total_customer_debt || 0, currency)}
                </p>
              </div>
              <Link
                href="/dashboard/sales/customers"
                className="text-xs font-medium text-primary hover:underline"
              >
                {t('collectDebt')}
              </Link>
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <Package className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{t('restockNeeded')}</p>
                  <p className="mt-0.5 text-sm font-medium">
                    {t('alertsSplit', {
                      out: alerts?.out_of_stock_count ?? 0,
                      low: alerts?.low_stock_count ?? 0,
                    })}
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/analytics/inventory"
                className="text-xs font-medium text-primary hover:underline"
              >
                {t('inspectStock')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
