'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Plus, Package, ScanBarcode, Download } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { StockMovement } from '@/api/inventory/movements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useMovements } from '@/hooks/useMovements';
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
import { StockAdjustmentDialog } from '@/components/features/inventory/adjustments/StockAdjustmentDialog';

type DirectionFilter = 'ALL' | 'DEDUCTION' | 'ADDITION';
type ReasonFilter = 'ALL' | 'DAMAGE' | 'LOSS' | 'EXPIRED' | 'CORRECTION' | 'OTHER';

export default function InventoryAdjustmentsPage() {
  const t = useTranslations('Inventory.Adjustments');
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [directionFilter, setDirectionFilter] = React.useState<DirectionFilter>('ALL');
  const [reasonFilter, setReasonFilter] = React.useState<ReasonFilter>('ALL');
  const [locationFilter, setLocationFilter] = React.useState<string>('ALL');

  const { data: allMovements = [], isLoading: isLoadingMovements } = useMovements(
    undefined,
    undefined,
    'ADJUSTMENT'
  );
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const activeWarehouses = React.useMemo(
    () => warehouses.filter((w) => w.is_active),
    [warehouses]
  );
  const hasMultipleLocations = activeWarehouses.length > 1;

  const warehouseNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    warehouses.forEach((w) => map.set(w.id, w.name));
    return map;
  }, [warehouses]);

  const adjustmentMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'ADJUSTMENT'),
    [allMovements]
  );

  const formatReason = React.useCallback(
    (reason?: string) => {
      switch (reason) {
        case 'DAMAGE':
          return t('reasons.DAMAGE');
        case 'LOSS':
          return t('reasons.LOSS');
        case 'EXPIRED':
          return t('reasons.EXPIRED');
        case 'CORRECTION':
          return t('reasons.CORRECTION');
        default:
          return t('reasons.OTHER');
      }
    },
    [t]
  );

  // KPI metrics normalized to tenant.base_currency
  const metrics = React.useMemo(() => {
    let totalCount = 0;
    let totalDeductedUnits = 0;
    let totalAddedUnits = 0;
    let shrinkageValueInBase = 0;

    for (const m of adjustmentMovements) {
      totalCount += 1;
      const qty = Number(m.quantity || 0);
      const isDeduction = Boolean(m.from_warehouse);

      if (isDeduction) {
        totalDeductedUnits += qty;
        if (m.unit_cost != null && m.unit_cost !== '' && Number(m.unit_cost) > 0) {
          const conv = convertToBaseCurrency(
            qty * Number(m.unit_cost),
            m.currency || baseCurrency,
            tenantDetails
          );
          if (!conv.missingRate) {
            shrinkageValueInBase += conv.amountInBase;
          }
        }
      } else {
        totalAddedUnits += qty;
      }
    }

    return {
      totalCount,
      totalDeductedUnits,
      totalAddedUnits,
      shrinkageValueInBase,
    };
  }, [adjustmentMovements, baseCurrency, tenantDetails]);

  const filteredMovements = React.useMemo(() => {
    return adjustmentMovements.filter((m) => {
      const isDeduction = Boolean(m.from_warehouse);
      if (directionFilter === 'DEDUCTION' && !isDeduction) return false;
      if (directionFilter === 'ADDITION' && isDeduction) return false;

      if (reasonFilter !== 'ALL') {
        const reason = m.metadata?.reason || 'CORRECTION';
        if (reason !== reasonFilter) return false;
      }

      if (locationFilter !== 'ALL') {
        const whId = m.from_warehouse || m.to_warehouse;
        if (whId !== locationFilter) return false;
      }

      return true;
    });
  }, [adjustmentMovements, directionFilter, reasonFilter, locationFilter]);

  const toggleDirectionCard = (target: 'DEDUCTION' | 'ADDITION') => {
    setDirectionFilter((prev) => (prev === target ? 'ALL' : target));
  };

  const handleExport = React.useCallback(
    (targetRows: StockMovement[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-ADJ-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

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
            ? t('export.meta.scopeSelected', { count: targetRows.length })
            : t('export.meta.scopeAll', { count: targetRows.length }),
        },
        { label: t('export.meta.baseCurrency'), value: baseCurrency },
        { label: t('export.meta.exportedBy'), value: exportedBy },
        { label: t('export.meta.generatedOn'), value: formattedDateTime }
      );

      const columns: ExcelColumnSpec[] = [
        { header: t('export.columns.rowNumber'), minWidth: 6, maxWidth: 8, align: 'center' },
        { header: t('export.columns.date'), minWidth: 12, maxWidth: 16, align: 'center' },
        { header: t('export.columns.sku'), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.product'), minWidth: 22, maxWidth: 36 },
        { header: t('export.columns.location'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.reason'), minWidth: 18, maxWidth: 24 },
        { header: t('export.columns.quantity'), minWidth: 12, maxWidth: 14, align: 'center' },
        { header: t('export.columns.unit'), minWidth: 10, maxWidth: 12, align: 'center' },
        { header: t('export.columns.costImpact', { currency: baseCurrency }), minWidth: 18, maxWidth: 24 },
        { header: t('export.columns.recordedBy'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.note'), minWidth: 20, maxWidth: 36 },
      ];

      let totalDeducted = 0;
      let totalAdded = 0;
      let shrinkageVal = 0;

      const rows: ExcelRowCell[][] = targetRows.map((m, idx) => {
        const qty = Number(m.quantity || 0);
        const isDeduction = Boolean(m.from_warehouse);
        const signedQty = isDeduction ? -qty : qty;
        if (isDeduction) totalDeducted += qty;
        else totalAdded += qty;

        const whId = m.from_warehouse || m.to_warehouse;
        const locationName = whId ? warehouseNameMap.get(whId) || 'Main Store' : 'Main Store';
        const dateStr = m.created_at ? new Date(m.created_at).toISOString().split('T')[0] : '';

        let costImpactStr = '--';
        if (m.unit_cost != null && m.unit_cost !== '' && Number(m.unit_cost) > 0) {
          const conv = convertToBaseCurrency(
            qty * Number(m.unit_cost),
            m.currency || baseCurrency,
            tenantDetails
          );
          if (!conv.missingRate) {
            costImpactStr = formatCurrencyAmount(
              isDeduction ? -conv.amountInBase : conv.amountInBase,
              baseCurrency
            );
            if (isDeduction) shrinkageVal += conv.amountInBase;
          }
        }

        return [
          { value: idx + 1, align: 'center' },
          { value: dateStr, align: 'center' },
          m.barcode || m.variant_sku || '',
          m.product_name || m.variant_sku || m.variant,
          locationName,
          formatReason(m.metadata?.reason),
          {
            value: signedQty > 0 ? `+${signedQty}` : signedQty,
            tone: isDeduction ? 'muted' : 'positive',
            align: 'center',
          },
          { value: m.unit_of_measure || 'Pcs', align: 'center' },
          costImpactStr,
          m.user_name || '-',
          m.reference || '',
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalEntries'), value: targetRows.length },
        { label: t('export.summary.totalDeductions'), value: totalDeducted },
        { label: t('export.summary.totalAdditions'), value: totalAdded },
        {
          label: t('export.summary.shrinkageValue', { currency: baseCurrency }),
          value: formatCurrencyAmount(shrinkageVal, baseCurrency),
        },
      ];

      const footerLines: string[] = [];
      const customFooter = tenantDetails?.settings?.pos_receipt_footer;
      if (customFooter) footerLines.push(customFooter);
      footerLines.push(t('export.footer', { business: businessName }));

      exportBrandedExcelReport({
        filename: `stock-adjustments-${dateStamp}.xlsx`,
        sheetName: t('title'),
        title: t('export.reportTitle'),
        metadataRows,
        columns,
        rows,
        summaryTitle: t('export.summaryTitle'),
        summaryRows,
        footerLines,
      });

      toast.success(t('export.success', { count: targetRows.length }));
    },
    [baseCurrency, businessProfile, formatReason, t, tenantDetails, user, warehouseNameMap]
  );

  const columns = React.useMemo<ColumnDef<StockMovement>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: 'product',
        accessorFn: (row) =>
          `${row.product_name || ''} ${row.barcode || ''} ${row.variant_sku || ''} ${row.reference || ''}`.trim(),
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.product')} />,
        cell: ({ row }) => {
          const m = row.original;
          const productName = m.product_name || m.variant_sku || m.variant;
          const barcode = m.barcode || m.variant_sku;

          return (
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                <Package className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <span className="block truncate max-w-[200px] sm:max-w-[240px] font-medium text-xs text-foreground">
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
        accessorFn: (row) => {
          const whId = row.from_warehouse || row.to_warehouse;
          return whId ? warehouseNameMap.get(whId) || whId : 'Main Store';
        },
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.location')} />,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {row.getValue('location')}
          </span>
        ),
      },
      {
        id: 'reason',
        accessorFn: (row) => formatReason(row.metadata?.reason),
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.reason')} />,
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground whitespace-nowrap">
            {row.getValue('reason')}
          </span>
        ),
      },
      {
        id: 'quantity',
        accessorFn: (row) => {
          const qty = Number(row.quantity || 0);
          return row.from_warehouse ? -qty : qty;
        },
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.quantity')} />,
        cell: ({ row }) => {
          const m = row.original;
          const qty = Number(m.quantity || 0);
          const isDeduction = Boolean(m.from_warehouse);
          const signedQty = isDeduction ? -qty : qty;
          const unit = m.unit_of_measure || 'Pcs';

          return (
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                isDeduction ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isDeduction ? `${signedQty} ${unit}` : `+${signedQty} ${unit}`}
            </span>
          );
        },
      },
      {
        id: 'cost_impact',
        accessorFn: (row) => {
          if (row.unit_cost == null || row.unit_cost === '') return 0;
          const qty = Number(row.quantity || 0);
          const conv = convertToBaseCurrency(
            qty * Number(row.unit_cost),
            row.currency || baseCurrency,
            tenantDetails
          );
          return row.from_warehouse ? -conv.amountInBase : conv.amountInBase;
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.costImpact')} />
        ),
        cell: ({ row }) => {
          const m = row.original;
          if (m.unit_cost == null || m.unit_cost === '' || Number(m.unit_cost) <= 0) {
            return <span className="text-xs text-muted-foreground">--</span>;
          }
          const qty = Number(m.quantity || 0);
          const conv = convertToBaseCurrency(
            qty * Number(m.unit_cost),
            m.currency || baseCurrency,
            tenantDetails
          );
          if (conv.missingRate) {
            return (
              <span className="text-xs text-amber-600 dark:text-amber-400">
                {formatCurrencyAmount(qty * Number(m.unit_cost), m.currency || baseCurrency)} ⚠️
              </span>
            );
          }
          const isDeduction = Boolean(m.from_warehouse);
          return (
            <span className="text-xs font-medium text-foreground whitespace-nowrap">
              {isDeduction ? '-' : '+'}
              {formatCurrencyAmount(conv.amountInBase, baseCurrency)}
            </span>
          );
        },
      },
      {
        accessorKey: 'user_name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.recordedBy')} />
        ),
        cell: ({ row }) => {
          const recordedBy = row.getValue('user_name') as string;
          return <span className="text-xs text-muted-foreground">{recordedBy || '-'}</span>;
        },
      },
      {
        id: 'reference',
        accessorFn: (row) => row.created_at || '',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.dateReference')} />
        ),
        cell: ({ row }) => {
          const m = row.original;
          const dateStr = m.created_at ? new Date(m.created_at).toLocaleDateString() : '-';
          return (
            <div className="min-w-0">
              <p className="font-medium text-xs text-foreground leading-none">{dateStr}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 truncate max-w-[180px]">
                {m.reference || t('table.defaultNote')}
              </p>
            </div>
          );
        },
      },
    ],
    [baseCurrency, formatReason, t, tenantDetails, warehouseNameMap]
  );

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
          onClick={() => setIsDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 shadow-none"
        >
          <Plus className="size-3.5" />
          <span>{t('recordAdjustment')}</span>
        </Button>
      </div>

      {/* 4 Actionable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">{t('cards.total')}</span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {metrics.totalCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.totalDesc')}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleDirectionCard('DEDUCTION')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            directionFilter === 'DEDUCTION'
              ? 'border-destructive/70 ring-1 ring-destructive/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.deductions')}
            </span>
            <span className="size-2 rounded-full bg-destructive" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            -{metrics.totalDeductedUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.deductionsDesc')}</p>
        </button>

        <button
          type="button"
          onClick={() => toggleDirectionCard('ADDITION')}
          className={`text-left rounded-lg border p-4 bg-card transition-colors ${
            directionFilter === 'ADDITION'
              ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
              : 'border-border/60 hover:border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t('cards.additions')}
            </span>
            <span className="size-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            +{metrics.totalAddedUnits}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t('cards.additionsDesc')}</p>
        </button>

        <div className="rounded-lg border border-border/60 p-4 bg-card">
          <span className="text-xs font-medium text-muted-foreground">
            {t('cards.shrinkageValue')}
          </span>
          <p className="text-2xl font-semibold tracking-tight text-foreground mt-2">
            {formatCurrencyAmount(metrics.shrinkageValueInBase, baseCurrency)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('cards.shrinkageValueDesc', { currency: baseCurrency })}
          </p>
        </div>
      </div>

      {/* Adjustments Table with Unified Toolbar */}
      <DataTable
        columns={columns}
        data={filteredMovements}
        searchKey="product"
        searchPlaceholder={t('searchPlaceholder')}
        isLoading={isLoadingMovements}
        emptyMessage={t('empty')}
        toolbarActions={(table) => {
          const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
          return (
          <>
            <Select
              value={reasonFilter}
              onValueChange={(val) => setReasonFilter(val as ReasonFilter)}
            >
              <SelectTrigger className="h-8 w-[155px] text-xs rounded-md border-border/60">
                <SelectValue placeholder={t('allReasons')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">
                  {t('allReasons')}
                </SelectItem>
                <SelectItem value="DAMAGE" className="text-xs">
                  {t('reasons.DAMAGE')}
                </SelectItem>
                <SelectItem value="LOSS" className="text-xs">
                  {t('reasons.LOSS')}
                </SelectItem>
                <SelectItem value="EXPIRED" className="text-xs">
                  {t('reasons.EXPIRED')}
                </SelectItem>
                <SelectItem value="CORRECTION" className="text-xs">
                  {t('reasons.CORRECTION')}
                </SelectItem>
                <SelectItem value="OTHER" className="text-xs">
                  {t('reasons.OTHER')}
                </SelectItem>
              </SelectContent>
            </Select>

            {hasMultipleLocations && (
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="h-8 w-[150px] text-xs rounded-md border-border/60">
                  <SelectValue placeholder={t('allLocations')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL" className="text-xs">
                    {t('allLocations')}
                  </SelectItem>
                  {activeWarehouses.map((wh) => (
                    <SelectItem key={wh.id} value={wh.id} className="text-xs">
                      {wh.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                handleExport(
                  selectedRows.length > 0 ? selectedRows : filteredMovements,
                  selectedRows.length > 0
                )
              }
              disabled={filteredMovements.length === 0}
              className="h-8 rounded-md px-2.5 text-xs font-medium border-border/60 gap-1.5"
            >
              <Download className="size-3.5 text-muted-foreground" />
              <span>
                {selectedRows.length > 0
                  ? t('export.buttonSelected', { count: selectedRows.length })
                  : t('export.button')}
              </span>
            </Button>
          </>
          );
        }}
      />

      {/* Adjustment Dialog */}
      <StockAdjustmentDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
