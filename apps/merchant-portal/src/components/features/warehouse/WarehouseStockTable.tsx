'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';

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

  const warehouseNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    warehouses.forEach((w) => map.set(w.id, w.name));
    return map;
  }, [warehouses]);

  const filteredStocks = React.useMemo(() => {
    if (selectedStockLocation === 'all') return allStocks;
    return allStocks.filter((s) => String(s.warehouse) === String(selectedStockLocation));
  }, [allStocks, selectedStockLocation]);

  const columns = React.useMemo<ColumnDef<Stock>[]>(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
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
      id: 'sku',
      accessorFn: (row) => `${row.variant_details?.sku || ''} ${row.warehouse_name || ''}`,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Variant Sku" />,
      cell: ({ row }) => {
        const sku = row.original.variant_details?.sku || row.original.variant;
        return (
          <span className="text-xs font-mono font-medium text-foreground">
            {sku || '-'}
          </span>
        );
      },
    },
    {
      id: 'warehouse',
      accessorFn: (row) => row.warehouse_name || '',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Location" />,
      cell: ({ row }) => {
        const name = row.original.warehouse_name || warehouseNameMap.get(row.original.warehouse) || '-';
        return <span className="text-xs text-muted-foreground">{name}</span>;
      },
    },
    {
      accessorKey: 'quantity',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Quantity on Hand" />,
      cell: ({ row }) => {
        const qty = Number(row.getValue('quantity') || 0);
        return <span className="text-xs font-semibold text-foreground">{qty} units</span>;
      },
    },
    {
      id: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Stock Status" />,
      cell: ({ row }) => {
        const qty = Number(row.original.quantity || 0);
        if (qty === 0) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
              Out of Stock
            </span>
          );
        }
        if (qty <= 5) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-amber-600">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Low Stock
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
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
  ], [warehouseNameMap]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 max-w-xs">
        <Select value={selectedStockLocation} onValueChange={setSelectedStockLocation}>
          <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">
              All Locations ({allStocks.length} records)
            </SelectItem>
            {warehouses.map((wh) => (
              <SelectItem key={wh.id} value={wh.id} className="text-xs">
                {wh.name} {wh.code ? `(${wh.code})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredStocks}
        searchKey="sku"
        searchPlaceholder="Filter inventory by sku or location..."
        isLoading={isLoadingStocks}
        emptyMessage="No inventory records found for this location."
      />
    </div>
  );
}
