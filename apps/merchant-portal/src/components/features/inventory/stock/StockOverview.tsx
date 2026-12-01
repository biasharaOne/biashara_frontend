'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Stock } from '@/api/inventory/stocks';
import { Warehouse } from '@/api/inventory/warehouses';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Package,
  ScanBarcode,
  Plus,
  SlidersHorizontal,
  ArrowRightLeft,
  MoreHorizontal,
  Download,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import {
  convertToBaseCurrency,
  formatCurrencyAmount,
  getTenantBaseCurrency,
} from '@/lib/currency';
import {
  exportBrandedExcelReport,
  ExcelColumnSpec,
  ExcelMetadataRow,
  ExcelRowCell,
} from '@/lib/excel';

export type StockStatusFilter =
  | 'all'
  | 'needs_restock'
  | 'out_of_stock'
  | 'low_stock'
  | 'healthy';

export type StockHealth = 'out_of_stock' | 'low_stock' | 'healthy';

export function getStockHealth(stock: Stock): StockHealth {
  const qty = Number(stock.quantity || 0);
  const threshold = Number(stock.variant_details?.low_stock_threshold ?? 5);
  if (qty <= 0) return 'out_of_stock';
  if (qty <= threshold) return 'low_stock';
  return 'healthy';
}

interface StockOverviewProps {
  stocks: Stock[];
  warehouses: Warehouse[];
  statusFilter: StockStatusFilter;
  onStatusFilterChange: (filter: StockStatusFilter) => void;
  onRestock: (stock: Stock) => void;
  onAdjust: (stock: Stock) => void;
  onTransfer: (stock: Stock) => void;
}

export function StockOverview({
  stocks,
  warehouses,
  statusFilter,
  onStatusFilterChange,
  onRestock,
  onAdjust,
  onTransfer,
}: StockOverviewProps) {
  const t = useTranslations('Inventory.Stock');
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [locationFilter, setLocationFilter] = React.useState<string>('all');
  const activeWarehouses = React.useMemo(
    () => warehouses.filter((w) => w.is_active),
    [warehouses]
  );
  const hasMultipleLocations = activeWarehouses.length > 1;

  const filteredStocks = React.useMemo(() => {
    return stocks.filter((stock) => {
      if (locationFilter !== 'all' && stock.warehouse !== locationFilter) {
        return false;
      }
      if (statusFilter === 'all') return true;
      const health = getStockHealth(stock);
      if (statusFilter === 'needs_restock') {
        return health === 'out_of_stock' || health === 'low_stock';
      }
      return health === statusFilter;
    });
  }, [stocks, locationFilter, statusFilter]);

  const handleExport = React.useCallback(
    (targetStocks: Stock[], isSelection: boolean) => {
      if (targetStocks.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-STK-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

      const profile = businessProfile || tenantDetails?.business_profile;
      const businessName = tenantDetails?.name || user?.tenant?.name || 'Biashara One Merchant';
      const exportedBy = user
        ? `${user.name || user.email}${user.role ? ` (${user.role})` : ''}`
        : 'Merchant Portal';

      const metadataRows: ExcelMetadataRow[] = [
        { label: t('export.meta.businessName'), value: businessName },
      ];
      if (profile?.tax_id) metadataRows.push({ label: t('export.meta.taxId'), value: profile.tax_id });
      if (profile?.commerce_reg) {
        metadataRows.push({ label: t('export.meta.commerceReg'), value: profile.commerce_reg });
      }
      if (profile?.address) metadataRows.push({ label: t('export.meta.address'), value: profile.address });
      if (profile?.phone) metadataRows.push({ label: t('export.meta.phone'), value: profile.phone });
      if (profile?.email) metadataRows.push({ label: t('export.meta.email'), value: profile.email });

      metadataRows.push(
        { label: t('export.meta.reportId'), value: reportId },
        {
          label: t('export.meta.scope'),
          value: isSelection
            ? t('export.meta.scopeSelected', { count: targetStocks.length })
            : t('export.meta.scopeAll', { count: targetStocks.length }),
        },
        { label: t('export.meta.baseCurrency'), value: baseCurrency },
        { label: t('export.meta.exportedBy'), value: exportedBy },
        { label: t('export.meta.generatedOn'), value: formattedDateTime }
      );

      const columns: ExcelColumnSpec[] = [
        { header: t('export.columns.rowNumber'), minWidth: 6, maxWidth: 8, align: 'center' },
        { header: t('export.columns.sku'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.product'), minWidth: 24, maxWidth: 40 },
        { header: t('export.columns.location'), minWidth: 16, maxWidth: 26 },
        { header: t('export.columns.quantity'), minWidth: 12, maxWidth: 14, align: 'center' },
        { header: t('export.columns.unit'), minWidth: 10, maxWidth: 14, align: 'center' },
        { header: t('export.columns.status'), minWidth: 14, maxWidth: 18, align: 'center' },
        { header: t('export.columns.unitCost'), minWidth: 14, maxWidth: 20 },
        {
          header: t('export.columns.valueBase', { currency: baseCurrency }),
          minWidth: 18,
          maxWidth: 24,
        },
        { header: t('export.columns.lastCounted'), minWidth: 14, maxWidth: 18, align: 'center' },
      ];

      let totalUnits = 0;
      let outOfStockCount = 0;
      let lowStockCount = 0;
      let totalCostInBase = 0;
      let totalRetailInBase = 0;

      const rows: ExcelRowCell[][] = targetStocks.map((stock, index) => {
        const qty = Number(stock.quantity || 0);
        totalUnits += qty;

        const health = getStockHealth(stock);
        if (health === 'out_of_stock') outOfStockCount++;
        if (health === 'low_stock') lowStockCount++;

        const v = stock.variant_details;
        const unit = v?.unit_of_measure || (v?.attributes?.unit as string) || 'Pcs';
        const productName = v?.product_name || v?.sku || stock.variant;
        const barcode = v?.barcode || v?.sku || '';

        const costPrice = v?.cost_price != null && v.cost_price !== '' ? Number(v.cost_price) : null;
        const costCurrency =
          v?.cost_price_currency || (v?.attributes?.cost_currency as string) || baseCurrency;
        const unitCostText =
          costPrice !== null ? formatCurrencyAmount(costPrice, costCurrency) : '';

        let costValueText = '';
        if (costPrice !== null) {
          const conv = convertToBaseCurrency(qty * costPrice, costCurrency, tenantDetails);
          if (!conv.missingRate) {
            totalCostInBase += conv.amountInBase;
            costValueText = formatCurrencyAmount(conv.amountInBase, baseCurrency);
          } else {
            costValueText = `${formatCurrencyAmount(qty * costPrice, costCurrency)} (No rate)`;
          }
        }

        const sellPrice = v?.price != null ? Number(v.price) : 0;
        const sellCurrency =
          v?.price_currency || (v?.attributes?.currency as string) || baseCurrency;
        const retailConv = convertToBaseCurrency(qty * sellPrice, sellCurrency, tenantDetails);
        if (!retailConv.missingRate) {
          totalRetailInBase += retailConv.amountInBase;
        }

        const statusLabel =
          health === 'out_of_stock'
            ? t('status.outOfStock')
            : health === 'low_stock'
              ? t('status.lowStock')
              : t('status.inStock');

        const countedDate = stock.last_counted_at
          ? new Date(stock.last_counted_at).toISOString().split('T')[0]
          : '';

        return [
          { value: index + 1, align: 'center' },
          barcode,
          productName,
          stock.warehouse_name || 'Main Store',
          { value: qty, align: 'center' },
          { value: unit, align: 'center' },
          {
            value: statusLabel,
            tone: health === 'healthy' ? 'positive' : 'muted',
            align: 'center',
          },
          unitCostText,
          costValueText,
          { value: countedDate, align: 'center' },
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalItems'), value: targetStocks.length },
        { label: t('export.summary.totalUnits'), value: totalUnits },
        { label: t('export.summary.outOfStockCount'), value: outOfStockCount },
        { label: t('export.summary.lowStockCount'), value: lowStockCount },
        {
          label: t('export.summary.totalCostValue', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalCostInBase, baseCurrency),
        },
        {
          label: t('export.summary.totalRetailValue', { currency: baseCurrency }),
          value: formatCurrencyAmount(totalRetailInBase, baseCurrency),
        },
      ];

      const footerLines: string[] = [];
      const customFooter = tenantDetails?.settings?.pos_receipt_footer;
      if (customFooter) footerLines.push(customFooter);
      footerLines.push(t('export.footer', { business: businessName }));

      exportBrandedExcelReport({
        filename: `stock-report-${dateStamp}.xlsx`,
        sheetName: t('title'),
        title: t('export.reportTitle'),
        metadataRows,
        columns,
        rows,
        summaryTitle: t('export.summaryTitle'),
        summaryRows,
        footerLines,
      });

      toast.success(t('export.success', { count: targetStocks.length }));
    },
    [baseCurrency, businessProfile, t, tenantDetails, user]
  );

  const columns = React.useMemo<ColumnDef<Stock>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value: boolean) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value: boolean) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: 'product',
        accessorFn: (row) => {
          const v = row.variant_details;
          return `${v?.product_name || ''} ${v?.sku || ''} ${v?.barcode || ''} ${row.variant}`.trim();
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.product')} />
        ),
        cell: ({ row }) => {
          const stock = row.original;
          const v = stock.variant_details;
          const productName = v?.product_name || v?.sku || stock.variant;
          const barcode = v?.barcode || v?.sku;

          return (
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <Package className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <span className="block truncate max-w-[200px] sm:max-w-[260px] font-medium text-xs text-foreground">
                  {productName}
                </span>
                {barcode && (
                  <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                    <ScanBarcode className="size-2.5 shrink-0" />
                    <span className="truncate max-w-[180px]">{barcode}</span>
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: 'location',
        accessorFn: (row) => row.warehouse_name || 'Main Store',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.location')} />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs whitespace-nowrap">
            {row.getValue('location')}
          </span>
        ),
      },
      {
        id: 'on_hand',
        accessorFn: (row) => Number(row.quantity || 0),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.onHand')} />
        ),
        cell: ({ row }) => {
          const stock = row.original;
          const qty = Number(stock.quantity || 0);
          const v = stock.variant_details;
          const unit = v?.unit_of_measure || (v?.attributes?.unit as string) || 'Pcs';
          const threshold = Number(v?.low_stock_threshold ?? 5);
          const health = getStockHealth(stock);

          const qtyColor =
            health === 'out_of_stock'
              ? 'text-destructive'
              : health === 'low_stock'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-foreground';

          return (
            <div>
              <span className={`text-xs font-semibold ${qtyColor}`}>
                {qty} {unit}
              </span>
              <span className="block text-[10px] text-muted-foreground">
                {t('table.minThreshold', { threshold })}
              </span>
            </div>
          );
        },
      },
      {
        id: 'status',
        accessorFn: (row) => getStockHealth(row),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.status')} />
        ),
        cell: ({ row }) => {
          const health = row.getValue('status') as StockHealth;
          const dotColor =
            health === 'out_of_stock'
              ? 'bg-destructive'
              : health === 'low_stock'
                ? 'bg-amber-500'
                : 'bg-emerald-500';
          const label =
            health === 'out_of_stock'
              ? t('status.outOfStock')
              : health === 'low_stock'
                ? t('status.lowStock')
                : t('status.inStock');

          return (
            <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
              <div className={`size-1.5 rounded-full ${dotColor}`} />
              <span className="text-muted-foreground text-xs">{label}</span>
            </div>
          );
        },
      },
      {
        id: 'value',
        accessorFn: (row) => {
          const qty = Number(row.quantity || 0);
          const v = row.variant_details;
          if (!v || v.cost_price == null || v.cost_price === '') return -1;
          const costCurr =
            v.cost_price_currency || (v.attributes?.cost_currency as string) || baseCurrency;
          const conv = convertToBaseCurrency(qty * Number(v.cost_price), costCurr, tenantDetails);
          return conv.missingRate ? -1 : conv.amountInBase;
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.value')} />
        ),
        cell: ({ row }) => {
          const stock = row.original;
          const qty = Number(stock.quantity || 0);
          const v = stock.variant_details;

          if (!v || v.cost_price == null || v.cost_price === '') {
            return <span className="text-xs text-muted-foreground/60">--</span>;
          }

          const costPrice = Number(v.cost_price);
          const costCurr =
            v.cost_price_currency || (v.attributes?.cost_currency as string) || baseCurrency;
          const totalInOriginal = qty * costPrice;
          const conv = convertToBaseCurrency(totalInOriginal, costCurr, tenantDetails);

          if (conv.missingRate) {
            return (
              <div className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 whitespace-nowrap">
                <AlertCircle className="size-3 shrink-0" />
                <span>{formatCurrencyAmount(totalInOriginal, costCurr)}</span>
              </div>
            );
          }

          return (
            <div className="whitespace-nowrap">
              <span className="text-xs font-medium text-foreground block">
                {formatCurrencyAmount(conv.amountInBase, baseCurrency)}
              </span>
              {costCurr !== baseCurrency && (
                <span className="text-[10px] text-muted-foreground">
                  {formatCurrencyAmount(totalInOriginal, costCurr)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'last_counted',
        accessorFn: (row) =>
          row.last_counted_at ? new Date(row.last_counted_at).toLocaleDateString() : '--',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.lastCounted')} />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs whitespace-nowrap">
            {row.getValue('last_counted')}
          </span>
        ),
      },
      {
        id: 'actions',
        enableSorting: false,
        enableHiding: false,
        cell: ({ row }) => {
          const stock = row.original;
          return (
            <div
              className="flex items-center justify-end gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2 text-[11px] rounded-md border-border/60 gap-1"
                onClick={() => onRestock(stock)}
              >
                <Plus className="size-3" />
                <span>{t('actions.restock')}</span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-7 w-7 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[170px]">
                  <DropdownMenuItem onClick={() => onRestock(stock)} className="cursor-pointer">
                    <Plus className="mr-2 size-4" />
                    {t('actions.restock')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAdjust(stock)} className="cursor-pointer">
                    <SlidersHorizontal className="mr-2 size-4" />
                    {t('actions.adjust')}
                  </DropdownMenuItem>
                  {hasMultipleLocations && (
                    <DropdownMenuItem onClick={() => onTransfer(stock)} className="cursor-pointer">
                      <ArrowRightLeft className="mr-2 size-4" />
                      {t('actions.transfer')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [t, baseCurrency, tenantDetails, hasMultipleLocations, onRestock, onAdjust, onTransfer]
  );

  return (
    <DataTable
      columns={columns}
      data={filteredStocks}
      searchKey="product"
      searchPlaceholder={t('searchPlaceholder')}
      emptyMessage={t('empty')}
      toolbarActions={(table) => {
        const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
        const allFilteredRows = table.getFilteredRowModel().rows.map((r) => r.original);
        const hasSelection = selectedRows.length > 0;
        const rowsToExport = hasSelection ? selectedRows : allFilteredRows;

        return (
          <div className="flex flex-wrap items-center gap-2">
            {hasMultipleLocations && (
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="h-8 w-[145px] text-xs rounded-md border-border/60 bg-transparent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end" className="rounded-md">
                  <SelectItem value="all" className="text-xs">
                    {t('filters.allLocations')}
                  </SelectItem>
                  {activeWarehouses.map((w) => (
                    <SelectItem key={w.id} value={w.id} className="text-xs">
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Select
              value={statusFilter}
              onValueChange={(val) => onStatusFilterChange(val as StockStatusFilter)}
            >
              <SelectTrigger className="h-8 w-[150px] text-xs rounded-md border-border/60 bg-transparent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end" className="rounded-md">
                <SelectItem value="all" className="text-xs">
                  {t('filters.allStatuses')}
                </SelectItem>
                <SelectItem value="needs_restock" className="text-xs">
                  {t('filters.needsRestock')}
                </SelectItem>
                <SelectItem value="out_of_stock" className="text-xs">
                  {t('filters.outOfStock')}
                </SelectItem>
                <SelectItem value="low_stock" className="text-xs">
                  {t('filters.lowStock')}
                </SelectItem>
                <SelectItem value="healthy" className="text-xs">
                  {t('filters.healthy')}
                </SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-md border-border/60 gap-1.5"
              onClick={() => handleExport(rowsToExport, hasSelection)}
              disabled={rowsToExport.length === 0}
            >
              <Download className="size-3.5 text-muted-foreground" />
              <span>
                {hasSelection
                  ? t('export.buttonSelected', { count: selectedRows.length })
                  : t('export.button')}
              </span>
            </Button>
          </div>
        );
      }}
    />
  );
}
