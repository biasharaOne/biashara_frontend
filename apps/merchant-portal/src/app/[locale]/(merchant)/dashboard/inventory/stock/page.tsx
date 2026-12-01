'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { Plus, SlidersHorizontal, Boxes, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStocks } from '@/hooks/useStocks';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { Stock } from '@/api/inventory/stocks';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import {
  convertToBaseCurrency,
  formatCurrencyAmount,
  getTenantBaseCurrency,
} from '@/lib/currency';
import {
  StockOverview,
  StockStatusFilter,
  getStockHealth,
} from '@/components/features/inventory/stock/StockOverview';
import { StockReceiptDialog } from '@/components/features/warehouse/StockReceiptDialog';
import { StockAdjustmentDialog } from '@/components/features/inventory/adjustments/StockAdjustmentDialog';
import { StockTransferDialog } from '@/components/features/warehouse/StockTransferDialog';

export default function StockPage() {
  const t = useTranslations('Inventory.Stock');
  const { data: stocks = [], isLoading } = useStocks();
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [statusFilter, setStatusFilter] = React.useState<StockStatusFilter>('all');

  // Action Dialog States (with optional pre-filled product/location context)
  const [receiptOpen, setReceiptOpen] = React.useState(false);
  const [adjustOpen, setAdjustOpen] = React.useState(false);
  const [transferOpen, setTransferOpen] = React.useState(false);
  const [activeVariantId, setActiveVariantId] = React.useState<string | undefined>(undefined);
  const [activeWarehouseId, setActiveWarehouseId] = React.useState<string | undefined>(undefined);

  const openReceipt = React.useCallback((stock?: Stock) => {
    setActiveVariantId(stock ? String(stock.variant_details?.id || stock.variant) : undefined);
    setActiveWarehouseId(stock?.warehouse);
    setReceiptOpen(true);
  }, []);

  const openAdjust = React.useCallback((stock?: Stock) => {
    setActiveVariantId(stock ? String(stock.variant_details?.id || stock.variant) : undefined);
    setActiveWarehouseId(stock?.warehouse);
    setAdjustOpen(true);
  }, []);

  const openTransfer = React.useCallback((stock?: Stock) => {
    setActiveVariantId(stock ? String(stock.variant_details?.id || stock.variant) : undefined);
    setActiveWarehouseId(stock?.warehouse);
    setTransferOpen(true);
  }, []);

  // Compute merchant-friendly KPI metrics normalized to tenant base_currency
  const metrics = React.useMemo(() => {
    let outOfStock = 0;
    let lowStock = 0;
    let totalUnits = 0;
    let totalCostInBase = 0;
    let totalRetailInBase = 0;
    let hasCostPrices = false;
    let hasMissingRate = false;
    const storeIds = new Set<string>();

    for (const s of stocks) {
      const qty = Number(s.quantity || 0);
      totalUnits += qty;
      if (s.warehouse) storeIds.add(s.warehouse);

      const health = getStockHealth(s);
      if (health === 'out_of_stock') outOfStock++;
      if (health === 'low_stock') lowStock++;

      const v = s.variant_details;
      if (v) {
        if (v.cost_price != null && v.cost_price !== '' && Number(v.cost_price) > 0) {
          hasCostPrices = true;
          const costCurr =
            v.cost_price_currency || (v.attributes?.cost_currency as string) || baseCurrency;
          const conv = convertToBaseCurrency(qty * Number(v.cost_price), costCurr, tenantDetails);
          if (conv.missingRate) {
            hasMissingRate = true;
          } else {
            totalCostInBase += conv.amountInBase;
          }
        }

        const sellPrice = Number(v.price || 0);
        const sellCurr =
          v.price_currency || (v.attributes?.currency as string) || baseCurrency;
        const retailConv = convertToBaseCurrency(qty * sellPrice, sellCurr, tenantDetails);
        if (retailConv.missingRate) {
          hasMissingRate = true;
        } else {
          totalRetailInBase += retailConv.amountInBase;
        }
      }
    }

    return {
      outOfStock,
      lowStock,
      totalUnits,
      totalCostInBase,
      totalRetailInBase,
      hasCostPrices,
      hasMissingRate,
      storeCount: Math.max(storeIds.size, warehouses.filter((w) => w.is_active).length, 1),
    };
  }, [stocks, warehouses, baseCurrency, tenantDetails]);

  const toggleCardFilter = (target: StockStatusFilter) => {
    setStatusFilter((prev) => (prev === target ? 'all' : target));
  };

  return (
    <div className="space-y-5">
      {/* Minimalist Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">{t('title')}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{t('description')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openAdjust()}
            className="h-8 rounded-md px-3 text-xs font-medium border-border/60 gap-1.5"
          >
            <SlidersHorizontal className="size-3.5 text-muted-foreground" />
            <span>{t('adjustStock')}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => openReceipt()}
            className="h-8 rounded-md px-3 text-xs font-medium shadow-none gap-1.5"
          >
            <Plus className="size-3.5" />
            <span>{t('receiveStock')}</span>
          </Button>
        </div>
      </div>

      {/* 4 Actionable Local-Merchant KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Out of Stock (Clickable Filter) */}
        <button
          type="button"
          onClick={() => toggleCardFilter('out_of_stock')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            statusFilter === 'out_of_stock'
              ? 'border-destructive/70 ring-1 ring-destructive/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.outOfStock')}
            </span>
            <span className="size-2 rounded-full bg-destructive" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.outOfStock}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.outOfStockDesc')}</p>
        </button>

        {/* Card 2: Low Stock Alerts (Clickable Filter) */}
        <button
          type="button"
          onClick={() => toggleCardFilter('low_stock')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            statusFilter === 'low_stock'
              ? 'border-amber-500/70 ring-1 ring-amber-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.lowStock')}
            </span>
            <span className="size-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.lowStock}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.lowStockDesc')}</p>
        </button>

        {/* Card 3: Total Units on Hand */}
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.totalUnits')}
            </span>
            <Boxes className="size-3.5 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.totalUnits.toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.totalUnitsDesc', {
              skus: stocks.length,
              locations: metrics.storeCount,
            })}
          </p>
        </div>

        {/* Card 4: Stock Value in Base Currency */}
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.stockValue', { currency: baseCurrency })}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2 truncate">
            {metrics.hasCostPrices
              ? formatCurrencyAmount(metrics.totalCostInBase, baseCurrency)
              : formatCurrencyAmount(metrics.totalRetailInBase, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1 truncate">
            {t('cards.stockValueDesc', {
              retailValue: formatCurrencyAmount(metrics.totalRetailInBase, baseCurrency),
            })}
          </p>
        </div>
      </div>

      {metrics.hasMissingRate && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          <AlertCircle className="size-4 shrink-0" />
          <span>{t('cards.missingRateWarning')}</span>
        </div>
      )}

      {/* Unified Stock Data Table */}
      <div className="min-h-[400px]">
        {isLoading ? (
          <div className="flex h-[400px] items-center justify-center rounded-lg border border-border/60 bg-card">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : (
          <StockOverview
            stocks={stocks}
            warehouses={warehouses}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onRestock={(s) => openReceipt(s)}
            onAdjust={(s) => openAdjust(s)}
            onTransfer={(s) => openTransfer(s)}
          />
        )}
      </div>

      {/* Operational Modals */}
      <StockReceiptDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        defaultVariantId={activeVariantId}
        defaultWarehouseId={activeWarehouseId}
      />
      <StockAdjustmentDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        defaultVariantId={activeVariantId}
        defaultWarehouseId={activeWarehouseId}
      />
      <StockTransferDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        defaultVariantId={activeVariantId}
        defaultFromWarehouseId={activeWarehouseId}
      />
    </div>
  );
}
