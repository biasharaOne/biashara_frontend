'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, AlertTriangle, ArrowRight, Lightbulb } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  useAnalyticsOverview,
  useInventoryAnalytics,
  useFinancialIntelligence,
  useSalesIntelligence,
} from '@/hooks/useAnalytics';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';

const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b'];

export default function AnalyticsOverviewPage() {
  const t = useTranslations('Analytics.Overview');
  const tPeriods = useTranslations('Analytics.periods');
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [days, setDays] = React.useState<7 | 30 | 90>(30);

  const { data: overview } = useAnalyticsOverview(days);
  const { data: inventory } = useInventoryAnalytics();
  const { data: financials } = useFinancialIntelligence();
  const { data: salesIntel } = useSalesIntelligence(days);

  const currency = salesIntel?.summary?.currency || overview?.sales?.currency || baseCurrency;

  const trendData = React.useMemo(() => {
    return (salesIntel?.daily_series || []).map((d) => ({
      date: d.date.slice(5),
      revenue: d.revenue,
      collected: d.collected,
    }));
  }, [salesIntel]);

  const paymentMixData = React.useMemo(() => {
    return (salesIntel?.by_payment_method || []).map((m) => ({
      name: m.method,
      value: m.total,
      share: m.share_pct,
    }));
  }, [salesIntel]);

  const categoryData = React.useMemo(() => {
    return (inventory?.distribution || []).slice(0, 6);
  }, [inventory]);

  const bestDay = React.useMemo(() => {
    const list = salesIntel?.by_weekday || [];
    if (list.length === 0) return null;
    return list.reduce((best, curr) => (curr.revenue > best.revenue ? curr : best), list[0]);
  }, [salesIntel]);

  const insights = React.useMemo(() => {
    const items: Array<{ tone: 'warn' | 'info' | 'good'; text: string }> = [];
    const outOfStock = inventory?.health?.out_of_stock || 0;
    const lowStock = inventory?.health?.low_stock || 0;
    const overdueDebt = financials?.debt_aging?.['30p_days'] || 0;

    if (outOfStock > 0) {
      items.push({ tone: 'warn', text: t('insights.outOfStockAlert', { count: outOfStock }) });
    }
    if (lowStock > 0) {
      items.push({ tone: 'warn', text: t('insights.lowStockAlert', { count: lowStock }) });
    }
    if (overdueDebt > 0) {
      items.push({
        tone: 'warn',
        text: t('insights.overdueDebtAlert', {
          amount: formatCurrencyAmount(overdueDebt, currency),
        }),
      });
    }
    if (bestDay && bestDay.revenue > 0) {
      items.push({
        tone: 'info',
        text: t('insights.bestDayInsight', {
          day: bestDay.day,
          amount: formatCurrencyAmount(bestDay.revenue, currency),
        }),
      });
    }
    if (items.length === 0) {
      items.push({ tone: 'good', text: t('insights.healthyBusiness') });
    }
    return items;
  }, [bestDay, currency, financials, inventory, t]);

  return (
    <div className="space-y-5">
      {/* Header + Period Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-border/60 bg-muted/30 p-0.5">
            {([7, 30, 90] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                  days === d
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tPeriods(`${d}d`)}
              </button>
            ))}
          </div>

          <Link href="/dashboard/analytics/sales">
            <Button size="sm" className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none">
              <TrendingUp className="size-3.5" />
              <span>{t('salesStudyBtn')}</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.revenue')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(salesIntel?.summary?.revenue ?? overview?.sales?.last_30_days ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.revenueDesc', {
              today: formatCurrencyAmount(overview?.sales?.today ?? 0, currency),
            })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.profit')}</span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(financials?.profitability?.gross_profit ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.profitDesc', {
              margin: financials?.profitability?.margin_percentage ?? 0,
            })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.inventory')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(inventory?.valuation?.total ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.inventoryDesc', {
              out: inventory?.health?.out_of_stock ?? 0,
              low: inventory?.health?.low_stock ?? 0,
            })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.debt')}</span>
            <span className="size-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(overview?.financials?.total_debt ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.debtDesc', {
              overdue: formatCurrencyAmount(financials?.debt_aging?.['30p_days'] ?? 0, currency),
            })}
          </p>
        </div>
      </div>

      {/* Actionable Insights */}
      <div className="rounded-lg border border-border/60 bg-card p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Lightbulb className="size-3.5 text-amber-500" />
          <span>{t('insights.title')}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {insights.map((item, idx) => (
            <div
              key={idx}
              className="rounded-md border border-border/50 bg-muted/20 px-3 py-2 text-xs text-foreground flex items-center gap-2"
            >
              {item.tone === 'warn' ? (
                <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
              ) : (
                <TrendingUp className="size-3.5 text-emerald-500 shrink-0" />
              )}
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row 1: Revenue Trend + Payment Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.revenueTrend')}</h2>
            <p className="text-[11px] text-muted-foreground">
              {t('charts.revenueTrendDesc', { currency })}
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name={t('charts.revenueLegend')}
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  name={t('charts.collectedLegend')}
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.paymentMix')}</h2>
            <p className="text-[11px] text-muted-foreground">{t('charts.paymentMixDesc')}</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {paymentMixData.map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Valuation Chart + Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.categoryVal')}</h2>
            <p className="text-[11px] text-muted-foreground">
              {t('charts.categoryValDesc', { currency })}
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="valuation" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Table */}
        <div className="rounded-lg border border-border/60 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50">
            <h2 className="text-xs font-semibold text-foreground">{t('tables.topProductsTitle')}</h2>
          </div>
          {(salesIntel?.top_products || []).length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">{t('tables.empty')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/30 text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">{t('tables.product')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.units')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.revenue')}</th>
                    <th className="text-right px-4 py-2 font-medium">{t('tables.margin')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {(salesIntel?.top_products || []).slice(0, 6).map((p, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-medium text-foreground truncate max-w-[160px]">
                        {p.name}
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{p.units_sold}</td>
                      <td className="px-3 py-2 text-right font-medium text-foreground">
                        {formatCurrencyAmount(p.revenue, currency)}
                      </td>
                      <td className="px-4 py-2 text-right text-emerald-600 dark:text-emerald-400">
                        {p.margin_pct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
