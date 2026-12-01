'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { StockMovement } from '@/api/inventory/movements';
import { Warehouse } from '@/api/inventory/warehouses';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  FileText,
  ShoppingCart,
  Activity,
  Package,
  ScanBarcode,
  Download,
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

export type MovementFlowFilter = 'ALL' | 'IN' | 'OUT' | 'TRANSFER';
export type MovementTypeFilter =
  | 'ALL'
  | 'RECEIPT'
  | 'SALE'
  | 'TRANSFER'
  | 'ADJUSTMENT'
  | 'RETURN';

export function getMovementDirection(movement: StockMovement): 'IN' | 'OUT' | 'TRANSFER' {
  if (movement.type === 'TRANSFER') return 'TRANSFER';
  if (movement.type === 'RECEIPT' || movement.type === 'RETURN') return 'IN';
  if (movement.type === 'SALE' || (movement.type as string) === 'SHIPMENT') return 'OUT';
  if (movement.type === 'ADJUSTMENT') {
    if (movement.from_warehouse && !movement.to_warehouse) return 'OUT';
    return 'IN';
  }
  return Number(movement.quantity || 0) < 0 ? 'OUT' : 'IN';
}

interface MovementsLedgerProps {
  movements: StockMovement[];
  warehouses: Warehouse[];
  flowFilter: MovementFlowFilter;
  isLoading?: boolean;
}

export function MovementsLedger({
  movements,
  warehouses,
  flowFilter,
  isLoading,
}: MovementsLedgerProps) {
  const t = useTranslations('Inventory.Movements');
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [typeFilter, setTypeFilter] = React.useState<MovementTypeFilter>('ALL');
  const [locationFilter, setLocationFilter] = React.useState<string>('ALL');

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

  const resolveWarehouseName = React.useCallback(
    (id?: string | null) => {
      if (!id) return '-';
      return warehouseNameMap.get(id) || id;
    },
    [warehouseNameMap]
  );

  const getTypeLabel = React.useCallback(
    (type: string) => {
      switch (type) {
        case 'RECEIPT':
          return t('types.RECEIPT');
        case 'SALE':
          return t('types.SALE');
        case 'TRANSFER':
          return t('types.TRANSFER');
        case 'ADJUSTMENT':
          return t('types.ADJUSTMENT');
        case 'RETURN':
          return t('types.RETURN');
        case 'SHIPMENT':
          return t('types.SHIPMENT');
        default:
          return type;
      }
    },
    [t]
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RECEIPT':
        return <ArrowDownLeft className="size-3.5 text-emerald-500" />;
      case 'TRANSFER':
        return <ArrowRightLeft className="size-3.5 text-blue-500" />;
      case 'SALE':
        return <ShoppingCart className="size-3.5 text-amber-500" />;
      case 'RETURN':
        return <ArrowUpRight className="size-3.5 text-purple-500" />;
      case 'ADJUSTMENT':
        return <FileText className="size-3.5 text-yellow-500" />;
      default:
        return <Activity className="size-3.5 text-muted-foreground" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'RECEIPT':
        return 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20';
      case 'TRANSFER':
        return 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20';
      case 'SALE':
        return 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/20';
      case 'RETURN':
        return 'bg-purple-500/10 text-purple-600 hover:bg-purple-500/20';
      case 'ADJUSTMENT':
        return 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20';
      default:
        return 'bg-muted text-muted-foreground hover:bg-muted/80';
    }
  };

  const filteredMovements = React.useMemo(() => {
    return movements.filter((m) => {
      if (flowFilter !== 'ALL' && getMovementDirection(m) !== flowFilter) {
        return false;
      }
      if (typeFilter !== 'ALL' && m.type !== typeFilter) {
        return false;
      }
      if (
        locationFilter !== 'ALL' &&
        m.from_warehouse !== locationFilter &&
        m.to_warehouse !== locationFilter
      ) {
        return false;
      }
      return true;
    });
  }, [movements, flowFilter, typeFilter, locationFilter]);

  const handleExport = React.useCallback(
    (targetRows: StockMovement[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-MOV-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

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
        { header: t('export.columns.date'), minWidth: 16, maxWidth: 20, align: 'center' },
        { header: t('export.columns.type'), minWidth: 12, maxWidth: 16, align: 'center' },
        { header: t('export.columns.sku'), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.product'), minWidth: 22, maxWidth: 36 },
        { header: t('export.columns.quantity'), minWidth: 10, maxWidth: 14, align: 'center' },
        { header: t('export.columns.unit'), minWidth: 10, maxWidth: 12, align: 'center' },
        { header: t('export.columns.costValue', { currency: baseCurrency }), minWidth: 16, maxWidth: 22 },
        { header: t('export.columns.locations'), minWidth: 18, maxWidth: 28 },
        { header: t('export.columns.user'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.reference'), minWidth: 18, maxWidth: 32 },
      ];

      let totalIn = 0;
      let totalOut = 0;
      let totalTransfers = 0;

      const rows: ExcelRowCell[][] = targetRows.map((m, idx) => {
        const qty = Math.abs(Number(m.quantity || 0));
        const dir = getMovementDirection(m);
        if (dir === 'IN') totalIn += qty;
        else if (dir === 'OUT') totalOut += qty;
        else totalTransfers += 1;

        const signedDisplay =
          dir === 'IN' ? `+${qty}` : dir === 'OUT' ? `-${qty}` : String(qty);

        const locationText =
          m.type === 'TRANSFER'
            ? `${resolveWarehouseName(m.from_warehouse)} -> ${resolveWarehouseName(m.to_warehouse)}`
            : resolveWarehouseName(m.to_warehouse || m.from_warehouse);

        let costStr = '--';
        if (m.unit_cost != null && m.unit_cost !== '' && Number(m.unit_cost) > 0) {
          const conv = convertToBaseCurrency(
            qty * Number(m.unit_cost),
            m.currency || baseCurrency,
            tenantDetails
          );
          if (!conv.missingRate) {
            costStr = formatCurrencyAmount(conv.amountInBase, baseCurrency);
          }
        }

        const dt = m.created_at ? new Date(m.created_at) : null;
        const dateStr = dt
          ? `${dt.toISOString().split('T')[0]} ${dt.toTimeString().slice(0, 5)}`
          : '';

        return [
          { value: idx + 1, align: 'center' },
          { value: dateStr, align: 'center' },
          { value: getTypeLabel(m.type), align: 'center' },
          m.barcode || m.variant_sku || '',
          m.product_name || m.variant_sku || m.variant,
          {
            value: signedDisplay,
            tone: dir === 'IN' ? 'positive' : dir === 'OUT' ? 'muted' : undefined,
            align: 'center',
          },
          { value: m.unit_of_measure || 'Pcs', align: 'center' },
          costStr,
          locationText,
          m.user_name || '-',
          m.reference || '-',
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalEntries'), value: targetRows.length },
        { label: t('export.summary.totalIn'), value: totalIn },
        { label: t('export.summary.totalOut'), value: totalOut },
        { label: t('export.summary.totalTransfers'), value: totalTransfers },
      ];

      const footerLines: string[] = [];
      const customFooter = tenantDetails?.settings?.pos_receipt_footer;
      if (customFooter) footerLines.push(customFooter);
      footerLines.push(t('export.footer', { business: businessName }));

      exportBrandedExcelReport({
        filename: `stock-movements-${dateStamp}.xlsx`,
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
    [baseCurrency, businessProfile, getTypeLabel, resolveWarehouseName, t, tenantDetails, user]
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
        accessorKey: 'type',
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.type')} />,
        cell: ({ row }) => {
          const type = row.getValue('type') as string;
          return (
            <Badge variant="secondary" className={`font-normal text-xs ${getTypeColor(type)}`}>
              <span className="flex items-center gap-1">
                {getTypeIcon(type)}
                {getTypeLabel(type)}
              </span>
            </Badge>
          );
        },
      },
      {
        id: 'product',
        accessorFn: (row) =>
          `${row.product_name || ''} ${row.barcode || ''} ${row.variant_sku || ''} ${row.reference || ''}`.trim(),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.product')} />
        ),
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
        id: 'quantity',
        accessorFn: (row) => {
          const qty = Math.abs(Number(row.quantity || 0));
          return getMovementDirection(row) === 'OUT' ? -qty : qty;
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.quantity')} />
        ),
        cell: ({ row }) => {
          const movement = row.original;
          const qty = Math.abs(Number(movement.quantity || 0));
          const dir = getMovementDirection(movement);
          const unit = movement.unit_of_measure || 'Pcs';

          const sign = dir === 'IN' ? '+' : dir === 'OUT' ? '-' : '';
          const colorClass =
            dir === 'IN'
              ? 'text-emerald-600 dark:text-emerald-400'
              : dir === 'OUT'
                ? 'text-destructive'
                : 'text-blue-600 dark:text-blue-400';

          return (
            <span className={`text-xs font-semibold whitespace-nowrap ${colorClass}`}>
              {sign}
              {qty} {unit}
            </span>
          );
        },
      },
      {
        id: 'cost_value',
        accessorFn: (row) => {
          if (row.unit_cost == null || row.unit_cost === '') return 0;
          const qty = Math.abs(Number(row.quantity || 0));
          const conv = convertToBaseCurrency(
            qty * Number(row.unit_cost),
            row.currency || baseCurrency,
            tenantDetails
          );
          return conv.amountInBase;
        },
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.costValue')} />
        ),
        cell: ({ row }) => {
          const m = row.original;
          if (m.unit_cost == null || m.unit_cost === '' || Number(m.unit_cost) <= 0) {
            return <span className="text-xs text-muted-foreground">--</span>;
          }
          const qty = Math.abs(Number(m.quantity || 0));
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
          return (
            <span className="text-xs font-medium text-foreground whitespace-nowrap">
              {formatCurrencyAmount(conv.amountInBase, baseCurrency)}
            </span>
          );
        },
      },
      {
        id: 'locations',
        accessorFn: (row) =>
          row.type === 'TRANSFER'
            ? `${resolveWarehouseName(row.from_warehouse)} -> ${resolveWarehouseName(row.to_warehouse)}`
            : resolveWarehouseName(row.to_warehouse || row.from_warehouse),
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.locations')} />
        ),
        cell: ({ row }) => {
          const movement = row.original;
          if (movement.type === 'TRANSFER') {
            return (
              <span className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
                <span className="truncate max-w-[90px]">
                  {resolveWarehouseName(movement.from_warehouse)}
                </span>
                <ArrowRightLeft className="size-3 shrink-0" />
                <span className="truncate max-w-[90px]">
                  {resolveWarehouseName(movement.to_warehouse)}
                </span>
              </span>
            );
          }
          return (
            <span className="truncate max-w-[160px] text-xs text-muted-foreground block">
              {resolveWarehouseName(movement.to_warehouse || movement.from_warehouse)}
            </span>
          );
        },
      },
      {
        accessorKey: 'user_name',
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.user')} />,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.getValue('user_name') || '-'}</span>
        ),
      },
      {
        accessorKey: 'reference',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t('table.reference')} />
        ),
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground font-mono truncate max-w-[160px] block">
            {row.getValue('reference') || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'created_at',
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.date')} />,
        cell: ({ row }) => {
          const dateStr = row.getValue('created_at') as string;
          const d = new Date(dateStr);
          return (
            <div className="flex flex-col text-xs text-muted-foreground whitespace-nowrap">
              <span>{d.toLocaleDateString()}</span>
              <span className="text-[11px] text-muted-foreground/70">
                {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        },
      },
    ],
    [baseCurrency, getTypeLabel, resolveWarehouseName, t, tenantDetails]
  );

  return (
    <DataTable
      columns={columns}
      data={filteredMovements}
      searchKey="product"
      searchPlaceholder={t('searchPlaceholder')}
      isLoading={isLoading}
      emptyMessage={t('empty')}
      toolbarActions={(table) => {
        const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
        return (
          <>
            <Select
              value={typeFilter}
              onValueChange={(val) => setTypeFilter(val as MovementTypeFilter)}
            >
              <SelectTrigger className="h-8 w-[145px] text-xs rounded-md border-border/60">
                <SelectValue placeholder={t('allTypes')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">
                  {t('allTypes')}
                </SelectItem>
                <SelectItem value="RECEIPT" className="text-xs">
                  {t('types.RECEIPT')}
                </SelectItem>
                <SelectItem value="SALE" className="text-xs">
                  {t('types.SALE')}
                </SelectItem>
                <SelectItem value="TRANSFER" className="text-xs">
                  {t('types.TRANSFER')}
                </SelectItem>
                <SelectItem value="ADJUSTMENT" className="text-xs">
                  {t('types.ADJUSTMENT')}
                </SelectItem>
                <SelectItem value="RETURN" className="text-xs">
                  {t('types.RETURN')}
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
  );
}
