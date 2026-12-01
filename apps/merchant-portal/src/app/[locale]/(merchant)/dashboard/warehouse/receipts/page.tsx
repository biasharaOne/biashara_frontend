'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { PackagePlus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useMovements } from '@/hooks/useMovements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import {
  convertToBaseCurrency,
  formatCurrencyAmount,
  getTenantBaseCurrency,
} from '@/lib/currency';
import { WarehouseReceiptsTable } from '@/components/features/warehouse/WarehouseReceiptsTable';
import { StockReceiptDialog } from '@/components/features/warehouse/StockReceiptDialog';

export default function WarehouseReceiptsPage() {
  const t = useTranslations('Inventory.Receipts');
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = React.useState(false);

  const { data: movements = [], isLoading } = useMovements(undefined, undefined, 'RECEIPT');
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const receipts = React.useMemo(
    () => movements.filter((m) => m.type === 'RECEIPT'),
    [movements]
  );

  const metrics = React.useMemo(() => {
    let totalCount = 0;
    let totalUnits = 0;
    let totalPurchaseValueInBase = 0;
    const distinctVariants = new Set<string>();

    for (const m of receipts) {
      totalCount += 1;
      const qty = Math.abs(Number(m.quantity || 0));
      totalUnits += qty;
      if (m.variant) distinctVariants.add(m.variant);

      if (m.unit_cost != null && m.unit_cost !== '' && Number(m.unit_cost) > 0) {
        const conv = convertToBaseCurrency(
          qty * Number(m.unit_cost),
          m.currency || baseCurrency,
          tenantDetails
        );
        if (!conv.missingRate) {
          totalPurchaseValueInBase += conv.amountInBase;
        }
      }
    }

    return {
      totalCount,
      totalUnits,
      totalPurchaseValueInBase,
      distinctProductsCount: distinctVariants.size,
    };
  }, [receipts, baseCurrency, tenantDetails]);

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsReceiptDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none"
        >
          <PackagePlus className="size-3.5" />
          <span>{t('receiveStock')}</span>
        </Button>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.total')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.totalCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.totalDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t('cards.units')}</span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            +{metrics.totalUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.unitsDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.purchaseValue')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.totalPurchaseValueInBase, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.purchaseValueDesc', { currency: baseCurrency })}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.products')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.distinctProductsCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.productsDesc')}</p>
        </div>
      </div>

      {/* Receipts Table */}
      <WarehouseReceiptsTable receipts={receipts} warehouses={warehouses} isLoading={isLoading} />

      {/* Receipt Dialog */}
      <StockReceiptDialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen} />
    </div>
  );
}
