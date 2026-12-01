'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Package, ScanBarcode, Download } from 'lucide-react';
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
import { Warehouse, fetchWarehouses } from '@/api/inventory/warehouses';
import { useMovements } from '@/hooks/useMovements';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useAuthStore } from '@/store/useAuthStore';
import { getTenantBaseCurrency } from '@/lib/currency';
import {
  exportBrandedExcelReport,
  ExcelColumnSpec,
  ExcelMetadataRow,
  ExcelRowCell,
} from '@/lib/excel';

interface WarehouseTransfersTableProps {
  transfers?: StockMovement[];
  warehouses?: Warehouse[];
  isLoading?: boolean;
}

export function WarehouseTransfersTable({
  transfers: transfersProp,
  warehouses: warehousesProp,
  isLoading: isLoadingProp,
}: WarehouseTransfersTableProps) {
  const t = useTranslations('Inventory.Transfers');
  const { tenantDetails, businessProfile } = useTenantSettings();
  const user = useAuthStore((state) => state.user);
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const [locationFilter, setLocationFilter] = React.useState<string>('ALL');

  const { data: fetchedMovements = [], isLoading: isFetchingMovements } = useMovements(
    undefined,
    undefined,
    'TRANSFER'
  );
  const { data: fetchedWarehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
    enabled: !warehousesProp,
  });

  const warehouses = warehousesProp ?? fetchedWarehouses;
  const isLoading = isLoadingProp ?? (transfersProp ? false : isFetchingMovements);

  const transferMovements = React.useMemo(() => {
    const source = transfersProp ?? fetchedMovements;
    return source.filter((m) => m.type === 'TRANSFER');
  }, [transfersProp, fetchedMovements]);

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

  const filteredTransfers = React.useMemo(() => {
    return transferMovements.filter((m) => {
      if (
        locationFilter !== 'ALL' &&
        m.from_warehouse !== locationFilter &&
        m.to_warehouse !== locationFilter
      ) {
        return false;
      }
      return true;
    });
  }, [transferMovements, locationFilter]);

  const handleExport = React.useCallback(
    (targetRows: StockMovement[], isSelection: boolean) => {
      if (targetRows.length === 0) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const dateStamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStamp = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const formattedDateTime = `${dateStamp} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const reportId = `EXP-TRF-${dateStamp.replace(/-/g, '')}-${timeStamp}`;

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
        { header: t('export.columns.fromLocation'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.toLocation'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.quantity'), minWidth: 12, maxWidth: 14, align: 'center' },
        { header: t('export.columns.unit'), minWidth: 10, maxWidth: 12, align: 'center' },
        { header: t('export.columns.operator'), minWidth: 16, maxWidth: 24 },
        { header: t('export.columns.reference'), minWidth: 18, maxWidth: 32 },
      ];

      let totalUnits = 0;
      const distinctVariants = new Set<string>();

      const rows: ExcelRowCell[][] = targetRows.map((m, idx) => {
        const qty = Math.abs(Number(m.quantity || 0));
        totalUnits += qty;
        if (m.variant) distinctVariants.add(m.variant);

        const fromName = m.from_warehouse
          ? warehouseNameMap.get(m.from_warehouse) || m.from_warehouse
          : t('table.external');
        const toName = m.to_warehouse
          ? warehouseNameMap.get(m.to_warehouse) || m.to_warehouse
          : t('table.external');
        const dateStr = m.created_at ? new Date(m.created_at).toISOString().split('T')[0] : '';

        return [
          { value: idx + 1, align: 'center' },
          { value: dateStr, align: 'center' },
          m.barcode || m.variant_sku || '',
          m.product_name || m.variant_sku || m.variant,
          fromName,
          toName,
          { value: qty, align: 'center' },
          { value: m.unit_of_measure || 'Pcs', align: 'center' },
          m.user_name || '-',
          m.reference || t('table.defaultRef'),
        ];
      });

      const summaryRows: ExcelMetadataRow[] = [
        { label: t('export.summary.totalEntries'), value: targetRows.length },
        { label: t('export.summary.totalUnits'), value: totalUnits },
        { label: t('export.summary.distinctProducts'), value: distinctVariants.size },
      ];

      const footerLines: string[] = [];
      const customFooter = tenantDetails?.settings?.pos_receipt_footer;
      if (customFooter) footerLines.push(customFooter);
      footerLines.push(t('export.footer', { business: businessName }));

      exportBrandedExcelReport({
        filename: `stock-transfers-${dateStamp}.xlsx`,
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
    [baseCurrency, businessProfile, t, tenantDetails, user, warehouseNameMap]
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
        id: 'route',
        accessorFn: (row) => {
          const fromName = row.from_warehouse
            ? warehouseNameMap.get(row.from_warehouse) || row.from_warehouse
            : t('table.external');
          const toName = row.to_warehouse
            ? warehouseNameMap.get(row.to_warehouse) || row.to_warehouse
            : t('table.external');
          return `${fromName} -> ${toName}`;
        },
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.route')} />,
        cell: ({ row }) => {
          const m = row.original;
          const fromName = m.from_warehouse
            ? warehouseNameMap.get(m.from_warehouse) || m.from_warehouse
            : t('table.external');
          const toName = m.to_warehouse
            ? warehouseNameMap.get(m.to_warehouse) || m.to_warehouse
            : t('table.external');
          return (
            <div className="flex items-center gap-1.5 text-xs text-foreground whitespace-nowrap">
              <span className="font-medium">{fromName}</span>
              <ArrowRight className="size-3 text-muted-foreground shrink-0" />
              <span className="font-medium">{toName}</span>
            </div>
          );
        },
      },
      {
        id: 'quantity',
        accessorFn: (row) => Math.abs(Number(row.quantity || 0)),
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.quantity')} />,
        cell: ({ row }) => {
          const m = row.original;
          const qty = Math.abs(Number(m.quantity || 0));
          const unit = m.unit_of_measure || 'Pcs';
          return (
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
              {qty} {unit}
            </span>
          );
        },
      },
      {
        accessorKey: 'user_name',
        header: ({ column }) => <DataTableColumnHeader column={column} title={t('table.operator')} />,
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
                {m.reference || t('table.defaultRef')}
              </p>
            </div>
          );
        },
      },
    ],
    [t, warehouseNameMap]
  );

  return (
    <DataTable
      columns={columns}
      data={filteredTransfers}
      searchKey="product"
      searchPlaceholder={t('searchPlaceholder')}
      isLoading={isLoading}
      emptyMessage={t('empty')}
      toolbarActions={(table) => {
        const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
        return (
          <>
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
                  selectedRows.length > 0 ? selectedRows : filteredTransfers,
                  selectedRows.length > 0
                )
              }
              disabled={filteredTransfers.length === 0}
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
