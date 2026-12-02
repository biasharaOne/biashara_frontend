'use client';

import * as React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ExternalLink, Monitor, Smartphone, Server, Settings2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useDashboardHome } from '@/hooks/useAnalytics';
import { useDevices } from '@/hooks/useDevices';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';

const POS_APP_URL = process.env.NEXT_PUBLIC_POS_URL || 'http://localhost:3003';

export default function PosOverviewPage() {
  const t = useTranslations('PosControl.Overview');
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const { data: home, isLoading: homeLoading } = useDashboardHome();
  const { data: devices = [], isLoading: devicesLoading } = useDevices();

  const currency = home?.currency || baseCurrency;
  const today = home?.today;
  const activeDevices = devices.filter((d) => d.is_active);
  const onlineDevices = activeDevices.filter((d) => d.is_online);

  const renderDeviceIcon = (type: string) => {
    if (type === 'LOCAL_SERVER') return <Server className="h-4 w-4 text-muted-foreground" />;
    if (type === 'MOBILE_PHONE') return <Smartphone className="h-4 w-4 text-muted-foreground" />;
    return <Monitor className="h-4 w-4 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6">
      {/* Header & Launch POS CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t('title')}</h1>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/pos/terminals">
              <Settings2 className="mr-1.5 h-3.5 w-3.5" />
              {t('manageTerminals')}
            </Link>
          </Button>
          <Button asChild size="sm">
            <a href={POS_APP_URL} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              {t('launchPos')}
            </a>
          </Button>
        </div>
      </div>

      {/* 4 Live POS KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('todayRevenue')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {homeLoading ? '—' : formatCurrencyAmount(today?.revenue || 0, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('todayRevenueHint')}</p>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('collectedToday')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {homeLoading ? '—' : formatCurrencyAmount(today?.collected || 0, currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('creditToday')}:{' '}
            {homeLoading ? '—' : formatCurrencyAmount(today?.credit || 0, currency)}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('ordersToday')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {homeLoading ? '—' : today?.orders ?? 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('ordersTodayHint')}</p>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{t('activeTerminals')}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {devicesLoading ? '—' : `${onlineDevices.length} / ${activeDevices.length}`}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('onlineTotalHint')}</p>
        </div>
      </div>

      {/* Two Panels: Connected Terminals & Recent POS Sales */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">{t('terminalsTitle')}</h2>
              <p className="text-xs text-muted-foreground">{t('terminalsSub')}</p>
            </div>
            <Link
              href="/dashboard/pos/terminals"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('viewAll')}
            </Link>
          </div>

          <div className="divide-y">
            {devicesLoading ? (
              <div className="py-8 text-center text-xs text-muted-foreground">{t('loading')}</div>
            ) : devices.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {t('noTerminals')}
              </div>
            ) : (
              devices.slice(0, 6).map((device) => (
                <div key={device.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    {renderDeviceIcon(device.device_type)}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{device.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {device.mac_address}
                        {device.app_version ? ` · v${device.app_version}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          !device.is_active
                            ? 'bg-muted-foreground/40'
                            : device.is_online
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                        }`}
                      />
                      {!device.is_active
                        ? t('disabledStatus')
                        : device.is_online
                          ? t('onlineStatus')
                          : t('offlineStatus')}
                    </span>
                    <p className="text-[11px] text-muted-foreground">
                      {device.last_seen_at
                        ? new Date(device.last_seen_at).toLocaleString()
                        : t('neverSeen')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium">{t('recentSalesTitle')}</h2>
              <p className="text-xs text-muted-foreground">{t('recentSalesSub')}</p>
            </div>
            <Link
              href="/dashboard/sales/orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('viewAll')}
            </Link>
          </div>

          <div className="divide-y">
            {(home?.recent_sales || []).length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {t('noRecentSales')}
              </div>
            ) : (
              home?.recent_sales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{sale.customer_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sale.cashier} ·{' '}
                      {new Date(sale.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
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
    </div>
  );
}
