'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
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
import { Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useSalesIntelligence } from '@/hooks/useAnalytics';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';
import { exportBrandedExcelReport, ExcelColumnSpec, ExcelMetadataRow } from '@/lib/excel';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];

export default function SalesAnalyticsPage() {
  const t = useTranslations('Analytics.Sales');
  const tPeriods = useTranslations('Analytics.periods');
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [days, setDays] = React.useState<7 | 30 | 90>(30);
  const { data: intel, isLoading } = useSalesIntelligence(days);

  const currency = intel?.summary?.currency || baseCurrency;

  // Combine historical daily revenue + 7-day forecast into one continuous chart series
  const forecastChartData = React.useMemo(() => {
    const history = (intel?.daily_series || []).map((d) => ({
      date: d.date.slice(5),
      actual: d.revenue,
      forecast: null as number | null,
    }));
    const projected = (intel?.forecast_series || []).map((f) => ({
      date: f.date.slice(5),
      actual: null as number | null,
      forecast: f.forecast,
    }));

    if (history.length > 0 && projected.length > 0) {
      const lastActual = history[history.length - 1];
      projected[0] = { ...projected[0], actual: lastActual.actual };
    }
    return [...history, ...projected];
  }, [intel]);

  const handleExportStudy = React.useCallback(() => {
    if (!intel) return;

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const businessName = tenantDetails?.name || user?.tenant?.name || 'Biashara One Merchant';

    const metadataRows: ExcelMetadataRow[] = [
      { label: 'Business', value: businessName },
      { label: 'Period', value: `${days} Days` },
      { label: 'Base Currency', value: currency },
      { label: 'Generated On', value: dateStamp },
    ];
    if (businessProfile?.phone) {
      metadataRows.splice(1, 0, { label: 'Phone', value: businessProfile.phone });
    }

    const columns: ExcelColumnSpec[] = [
      { header: '#', minWidth: 6, maxWidth: 8, align: 'center' },
      { header: t('tables.product'), minWidth: 22, maxWidth: 36 },
      { header: t('tables.sku'), minWidth: 16, maxWidth: 22 },
      { header: t('tables.unitsSold'), minWidth: 12, maxWidth: 14, align: 'center' },
      { header: t('tables.revenue'), minWidth: 16, maxWidth: 22 },
      { header: t('tables.estProfit'), minWidth: 16, maxWidth: 22 },
      { header: t('tables.margin'), minWidth: 12, maxWidth: 14, align: 'center' },
    ];

    const rows = intel.top_products.map((p, idx) => [
      { value: idx + 1, align: 'center' as const },
      p.name,
      p.sku,
      { value: p.units_sold, align: 'center' as const },
      formatCurrencyAmount(p.revenue, currency),
      formatCurrencyAmount(p.profit, currency),
      { value: `${p.margin_pct}%`, align: 'center' as const },
    ]);

    const summaryRows: ExcelMetadataRow[] = [
      { label: t('cards.revenue'), value: formatCurrencyAmount(intel.summary.revenue, currency) },
      { label: t('cards.orders'), value: intel.summary.orders_count },
      { label: t('cards.avgBasket'), value: formatCurrencyAmount(intel.summary.avg_basket, currency) },
      { label: t('cards.collectionRate'), value: `${intel.summary.collection_rate_pct}%` },
    ];

    exportBrandedExcelReport({
      filename: `sales-study-${days}d-${dateStamp}.xlsx`,
      sheetName: 'Sales Study',
      title: t('export.reportTitle'),
      metadataRows,
      columns,
      rows,
      summaryTitle: t('export.summaryTitle'),
      summaryRows,
      footerLines: [t('export.footer', { business: businessName })],
    });

    toast.success(t('export.success'));
  }, [businessProfile, currency, days, intel, t, tenantDetails, user]);

  const growthSign = (intel?.summary?.growth_pct || 0) >= 0 ? '+' : '';

  return (
    <div className="space-y-5">
      {/* Header + Period Toggle + Export */}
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

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportStudy}
            disabled={!intel || isLoading}
            className="h-8 rounded-md px-3 text-xs font-medium border-border/60 gap-1.5"
          >
            <Download className="size-3.5 text-muted-foreground" />
            <span>{t('exportBtn')}</span>
          </Button>
        </div>
      </div>

      {/* 4 Sales KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.revenue')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(intel?.summary?.revenue ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.revenueDesc', {
              growth: `${growthSign}${intel?.summary?.growth_pct ?? 0}%`,
              days,
            })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.avgBasket')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(intel?.summary?.avg_basket ?? 0, currency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.avgBasketDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.orders')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {intel?.summary?.orders_count ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.ordersDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.collectionRate')}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {intel?.summary?.collection_rate_pct ?? 0}%
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.collectionRateDesc', {
              amount: formatCurrencyAmount(intel?.summary?.collected ?? 0, currency),
            })}
          </p>
        </div>
      </div>

      {/* Chart 1: Revenue History + 7-Day Forecast */}
      <div className="rounded-lg border border-border/60 bg-card p-4">
        <div className="mb-3">
          <h2 className="text-xs font-semibold text-foreground">{t('charts.forecastTitle')}</h2>
          <p className="text-[11px] text-muted-foreground">{t('charts.forecastDesc')}</p>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={forecastChartData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area
                type="monotone"
                dataKey="actual"
                name={t('charts.actualLegend')}
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="forecast"
                name={t('charts.forecastLegend')}
                stroke="#10b981"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts 2, 3, 4: Weekday, Hourly, Currency */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.weekdayTitle')}</h2>
            <p className="text-[11px] text-muted-foreground">{t('charts.weekdayDesc')}</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intel?.by_weekday || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.hourTitle')}</h2>
            <p className="text-[11px] text-muted-foreground">{t('charts.hourDesc')}</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intel?.by_hour || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={3} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-card p-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-foreground">{t('charts.currencyTitle')}</h2>
            <p className="text-[11px] text-muted-foreground">{t('charts.currencyDesc')}</p>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={intel?.by_currency || []}
                  dataKey="base_total"
                  nameKey="currency"
                  cx="50%"
                  cy="45%"
                  innerRadius={42}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {(intel?.by_currency || []).map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Understandable Merchant Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-lg border border-border/60 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50">
            <h2 className="text-xs font-semibold text-foreground">
              {t('tables.topProductsTitle')}
            </h2>
          </div>
          {(intel?.top_products || []).length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">{t('tables.empty')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/30 text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">{t('tables.product')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.unitsSold')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.revenue')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.estProfit')}</th>
                    <th className="text-right px-4 py-2 font-medium">{t('tables.margin')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {(intel?.top_products || []).map((p, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2">
                        <p className="font-medium text-foreground truncate max-w-[180px]">{p.name}</p>
                        <p className="text-[10px] font-mono text-muted-foreground">{p.sku}</p>
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{p.units_sold}</td>
                      <td className="px-3 py-2 text-right font-medium text-foreground">
                        {formatCurrencyAmount(p.revenue, currency)}
                      </td>
                      <td className="px-3 py-2 text-right text-emerald-600 dark:text-emerald-400">
                        {formatCurrencyAmount(p.profit, currency)}
                      </td>
                      <td className="px-4 py-2 text-right text-muted-foreground">{p.margin_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-border/60 bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border/50">
            <h2 className="text-xs font-semibold text-foreground">
              {t('tables.paymentMethodsTitle')}
            </h2>
          </div>
          {(intel?.by_payment_method || []).length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">{t('tables.empty')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/30 text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">{t('tables.method')}</th>
                    <th className="text-right px-3 py-2 font-medium">{t('tables.transactions')}</th>
                    <th className="text-right px-3 py-2 font-medium">
                      {t('tables.total', { currency })}
                    </th>
                    <th className="text-right px-4 py-2 font-medium">{t('tables.share')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {(intel?.by_payment_method || []).map((m, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 font-medium text-foreground">{m.method}</td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{m.count}</td>
                      <td className="px-3 py-2 text-right font-medium text-foreground">
                        {formatCurrencyAmount(m.total, currency)}
                      </td>
                      <td className="px-4 py-2 text-right text-muted-foreground">{m.share_pct}%</td>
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
