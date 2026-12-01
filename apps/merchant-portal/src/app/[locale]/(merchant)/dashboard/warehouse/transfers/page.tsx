'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftRight, Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useMovements } from '@/hooks/useMovements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { WarehouseTransfersTable } from '@/components/features/warehouse/WarehouseTransfersTable';
import { StockTransferDialog } from '@/components/features/warehouse/StockTransferDialog';

export default function WarehouseTransfersPage() {
  const t = useTranslations('Inventory.Transfers');
  const [isTransferDialogOpen, setIsTransferDialogOpen] = React.useState(false);

  const { data: movements = [], isLoading } = useMovements(undefined, undefined, 'TRANSFER');
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const activeWarehouses = React.useMemo(
    () => warehouses.filter((w) => w.is_active),
    [warehouses]
  );
  const canTransfer = activeWarehouses.length >= 2;

  const transfers = React.useMemo(
    () => movements.filter((m) => m.type === 'TRANSFER'),
    [movements]
  );

  const metrics = React.useMemo(() => {
    let totalCount = 0;
    let totalUnits = 0;
    const distinctVariants = new Set<string>();

    for (const m of transfers) {
      totalCount += 1;
      totalUnits += Math.abs(Number(m.quantity || 0));
      if (m.variant) distinctVariants.add(m.variant);
    }

    return {
      totalCount,
      totalUnits,
      activeLocationsCount: activeWarehouses.length,
      distinctProductsCount: distinctVariants.size,
    };
  }, [transfers, activeWarehouses.length]);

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
          disabled={!canTransfer}
          onClick={() => setIsTransferDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none"
        >
          <ArrowLeftRight className="size-3.5" />
          <span>{t('transferStock')}</span>
        </Button>
      </div>

      {/* Single-Store Explanatory Banner */}
      {!canTransfer && (
        <div className="rounded-lg border border-border/60 bg-muted/30 px-3.5 py-2.5 text-xs text-muted-foreground flex items-center gap-2">
          <Info className="size-4 shrink-0 text-muted-foreground" />
          <span>{t('singleLocationNotice')}</span>
        </div>
      )}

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
            <span className="size-2 rounded-full bg-blue-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.totalUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.unitsDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.locations')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.activeLocationsCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.locationsDesc')}</p>
        </div>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.products')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.distinctProductsCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.productsDesc')}</p>
        </div>
      </div>

      {/* Transfers Table */}
      <WarehouseTransfersTable transfers={transfers} warehouses={warehouses} isLoading={isLoading} />

      {/* Transfer Dialog */}
      <StockTransferDialog open={isTransferDialogOpen} onOpenChange={setIsTransferDialogOpen} />
    </div>
  );
}
