'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Calculator, Users, Receipt } from 'lucide-react';
import { Link } from '@/i18n/routing';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSales } from '@/hooks/useSales';
import { useCustomers } from '@/hooks/useCustomers';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import {
  convertToBaseCurrency,
  formatCurrencyAmount,
  getTenantBaseCurrency,
} from '@/lib/currency';

export default function SalesOverviewPage() {
  const t = useTranslations('Sales.Overview');
  const tOrders = useTranslations('Sales.Orders');
  const { data: sales = [], isLoading } = useSales();
  const { data: customers = [] } = useCustomers();
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const metrics = React.useMemo(() => {
    let totalRevenue = 0;
    let totalCollected = 0;
    let count = 0;

    for (const s of sales) {
      count += 1;
      if (s.status === 'CANCELLED') continue;
      const revConv = convertToBaseCurrency(s.total_amount, s.currency || baseCurrency, tenantDetails);
      const paidConv = convertToBaseCurrency(s.paid_amount, s.currency || baseCurrency, tenantDetails);
      totalRevenue += revConv.missingRate ? Number(s.total_amount || 0) : revConv.amountInBase;
      totalCollected += paidConv.missingRate ? Number(s.paid_amount || 0) : paidConv.amountInBase;
    }

    const totalCustomerDebt = customers.reduce(
      (sum, c) => sum + Number(c.total_debt || 0),
      0
    );

    return {
      totalRevenue,
      totalCollected,
      totalCustomerDebt,
      count,
    };
  }, [sales, customers, baseCurrency, tenantDetails]);

  const recentSales = React.useMemo(() => sales.slice(0, 8), [sales]);

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/sales/customers">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-3 rounded-md text-xs font-medium border-border/60 gap-1.5"
            >
              <Users className="size-3.5 text-muted-foreground" />
              <span>{t('viewCustomers')}</span>
            </Button>
          </Link>
          <Link href="/dashboard/sales/orders">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-3 rounded-md text-xs font-medium border-border/60 gap-1.5"
            >
              <Receipt className="size-3.5 text-muted-foreground" />
              <span>{t('viewTransactions')}</span>
            </Button>
          </Link>
          <Link href="/pos">
            <Button size="sm" className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none">
              <Calculator className="size-3.5" />
              <span>{t('openPos')}</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.totalRevenue')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalRevenue, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.totalRevenueDesc', { currency: baseCurrency })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.collected')}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalCollected, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.collectedDesc')}</p>
        </div>

        <Link
          href="/dashboard/sales/customers"
          className="rounded-lg border border-border/60 hover:border-border p-4 bg-card transition-colors block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.credit')}</span>
            <span className="size-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalCustomerDebt, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.creditDesc')}</p>
        </Link>

        <Link
          href="/dashboard/sales/orders"
          className="rounded-lg border border-border/60 hover:border-border p-4 bg-card transition-colors block"
        >
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.transactions')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.count}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.transactionsDesc')}</p>
        </Link>
      </div>

      {/* Recent Transactions List */}
      <div className="rounded-lg border border-border/60 bg-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-foreground">{t('recentTitle')}</h2>
          <Link
            href="/dashboard/sales/orders"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {t('viewTransactions')}
          </Link>
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-xs text-muted-foreground">...</div>
        ) : recentSales.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">{tOrders('empty')}</div>
        ) : (
          <div className="divide-y divide-border/40">
            {recentSales.map((s) => (
              <div key={s.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    {s.customer_name || tOrders('walkInCustomer')}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {s.reference || `#${s.id.slice(0, 8)}`} • {tOrders(`methods.${s.payment_method}`)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant="secondary" className="text-[11px] font-normal">
                    {tOrders(`statuses.${s.status}`)}
                  </Badge>
                  <span className="text-xs font-semibold text-foreground">
                    {formatCurrencyAmount(s.total_amount, s.currency || baseCurrency)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
