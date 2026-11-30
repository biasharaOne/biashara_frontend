'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { Stock } from '@/api/inventory/stocks';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { Package, TrendingDown } from 'lucide-react';
import { QuickAdjustPopover } from './QuickAdjustPopover';
import { useMemo } from 'react';

interface StockOverviewProps {
  stocks: Stock[];
}

export function StockOverview({ stocks }: StockOverviewProps) {
  const t = useTranslations('Inventory.Stock');

  const columns = useMemo<ColumnDef<Stock>[]>(() => [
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
      accessorFn: (row) => row.variant_details?.sku || row.variant,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Product / Variant" />
      ),
      cell: ({ row }) => {
        const stock = row.original;
        const qty = Number(stock.quantity);
        const variantName = stock.variant_details?.sku || stock.variant;
        const threshold = stock.variant_details?.low_stock_threshold || 0;
        const isLowStock = qty <= threshold;

        return (
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
              <Package className="size-4 text-muted-foreground" />
            </div>
            <div>
              <span className="block truncate max-w-[200px] sm:max-w-[280px] font-medium text-xs text-foreground">
                {variantName}
              </span>
              {isLowStock && (
                <span className="text-[11px] text-destructive font-medium flex items-center mt-0.5">
                  <TrendingDown className="size-3 mr-1" />
                  Low Stock
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: 'location',
      accessorFn: (row) => row.warehouse_name || 'Main Warehouse',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Location" />
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {row.getValue('location')}
        </span>
      ),
    },
    {
      id: 'in_stock',
      accessorFn: (row) => Number(row.quantity),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="In Stock" />
      ),
      cell: ({ row }) => {
        const stock = row.original;
        const qty = Number(stock.quantity);
        const threshold = stock.variant_details?.low_stock_threshold || 0;
        const isLowStock = qty <= threshold;

        return (
          <span className={`text-xs font-semibold ${isLowStock ? 'text-destructive' : 'text-foreground'}`}>
            {qty}
          </span>
        );
      },
    },
    {
      id: 'last_counted',
      accessorFn: (row) =>
        row.last_counted_at ? new Date(row.last_counted_at).toLocaleDateString() : '-',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Last Counted" />
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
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
        const qty = Number(stock.quantity);
        return (
          <div className="text-right">
            <QuickAdjustPopover
              variantId={stock.variant_details?.id?.toString() || stock.variant}
              warehouseId={stock.warehouse}
              currentQuantity={qty}
            />
          </div>
        );
      },
    },
  ], []);

  return (
    <DataTable
      columns={columns}
      data={stocks}
      searchKey="product"
      searchPlaceholder="Filter stock..."
      emptyMessage="No stock data available."
    />
  );
}
