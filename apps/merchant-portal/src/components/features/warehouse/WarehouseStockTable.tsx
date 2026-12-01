'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Package, ScanBarcode } from 'lucide-react';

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

import { Stock } from '@/api/inventory/stocks';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useStocks } from '@/hooks/useStocks';
import { QuickAdjustPopover } from '@/components/features/inventory/stock/QuickAdjustPopover';

interface WarehouseStockTableProps {
  initialLocationId?: string;
}

export function WarehouseStockTable({ initialLocationId = 'all' }: WarehouseStockTableProps) {
  const [selectedStockLocation, setSelectedStockLocation] = React.useState<string>(initialLocationId);

  const { data: allStocks = [], isLoading: isLoadingStocks } = useStocks();
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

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

  const filteredStocks = React.useMemo(() => {
    if (selectedStockLocation === 'all') return allStocks;
    return allStocks.filter((s) => String(s.warehouse) === String(selectedStockLocation));
  }, [allStocks, selectedStockLocation]);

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
        accessorFn: (row) => {
          const v = row.variant_details;
          return `${v?.product_name || ''} ${v?.barcode || ''} ${v?.sku || ''} ${row.warehouse_name || ''}`.trim();
        },
        header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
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
        id: 'warehouse',
        accessorFn: (row) => row.warehouse_name || '',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Location" />,
        cell: ({ row }) => {
          const name =
            row.original.warehouse_name || warehouseNameMap.get(row.original.warehouse) || '-';
          return <span className="text-xs text-muted-foreground">{name}</span>;
        },
      },
      {
        accessorKey: 'quantity',
        header: ({ column }) => <DataTableColumnHeader column={column} title="On Hand" />,
        cell: ({ row }) => {
          const stock = row.original;
          const qty = Number(stock.quantity || 0);
          const v = stock.variant_details;
          const unit = v?.unit_of_measure || (v?.attributes?.unit as string) || 'Pcs';
          return (
            <span className="text-xs font-semibold text-foreground whitespace-nowrap">
              {qty} {unit}
            </span>
          );
        },
      },
      {
        id: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
          const stock = row.original;
          const qty = Number(stock.quantity || 0);
          const threshold = Number(stock.variant_details?.low_stock_threshold ?? 5);
          if (qty <= 0) {
            return (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                Out of Stock
              </span>
            );
          }
          if (qty <= threshold) {
            return (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Low Stock
              </span>
            );
          }
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-foreground whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              In Stock
            </span>
          );
        },
      },
      {
        id: 'adjust',
        header: () => <div className="text-right">Quick Adjust</div>,
        cell: ({ row }) => {
          const stock = row.original;
          return (
            <div className="flex justify-end">
              <QuickAdjustPopover
                variantId={String(stock.variant)}
                warehouseId={String(stock.warehouse)}
                currentQuantity={Number(stock.quantity || 0)}
              />
            </div>
          );
        },
      },
    ],
    [warehouseNameMap]
  );

  return (
    <DataTable
      columns={columns}
      data={filteredStocks}
      searchKey="product"
      searchPlaceholder="Search by product name or barcode..."
      isLoading={isLoadingStocks}
      emptyMessage="No inventory records found."
      toolbarActions={
        hasMultipleLocations
          ? () => (
              <Select value={selectedStockLocation} onValueChange={setSelectedStockLocation}>
                <SelectTrigger className="h-8 w-[170px] text-xs rounded-md border-border/60">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">
                    All Locations ({allStocks.length})
                  </SelectItem>
                  {activeWarehouses.map((wh) => (
                    <SelectItem key={wh.id} value={wh.id} className="text-xs">
                      {wh.name} {wh.code ? `(${wh.code})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )
          : undefined
      }
    />
  );
}
