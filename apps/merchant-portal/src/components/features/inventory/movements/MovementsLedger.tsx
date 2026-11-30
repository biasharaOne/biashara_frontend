'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ColumnDef } from '@tanstack/react-table';
import { StockMovement } from '@/api/inventory/movements';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight, FileText, ShoppingCart, Activity } from 'lucide-react';
import { useMemo } from 'react';

interface MovementsLedgerProps {
  movements: StockMovement[];
}

export function MovementsLedger({ movements }: MovementsLedgerProps) {
  const t = useTranslations('Inventory.Movements');

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RECEIPT': return <ArrowDownLeft className="size-3.5 text-emerald-500" />;
      case 'TRANSFER': return <ArrowRightLeft className="size-3.5 text-blue-500" />;
      case 'SALE': return <ShoppingCart className="size-3.5 text-amber-500" />;
      case 'RETURN': return <ArrowUpRight className="size-3.5 text-purple-500" />;
      case 'ADJUSTMENT': return <FileText className="size-3.5 text-yellow-500" />;
      default: return <Activity className="size-3.5 text-muted-foreground" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'RECEIPT': return 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20';
      case 'TRANSFER': return 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20';
      case 'SALE': return 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/20';
      case 'RETURN': return 'bg-purple-500/10 text-purple-600 hover:bg-purple-500/20';
      case 'ADJUSTMENT': return 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20';
      default: return 'bg-muted text-muted-foreground hover:bg-muted/80';
    }
  };

  const columns = useMemo<ColumnDef<StockMovement>[]>(() => [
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
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Type" />
      ),
      cell: ({ row }) => {
        const type = row.getValue('type') as string;
        return (
          <Badge variant="secondary" className={`font-normal text-xs ${getTypeColor(type)}`}>
            <span className="flex items-center gap-1">
              {getTypeIcon(type)}
              {type}
            </span>
          </Badge>
        );
      },
    },
    {
      accessorKey: 'variant_sku',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Product / SKU" />
      ),
      cell: ({ row }) => (
        <span className="block truncate max-w-[180px] font-medium text-xs text-foreground">
          {row.getValue('variant_sku')}
        </span>
      ),
    },
    {
      id: 'quantity',
      accessorFn: (row) => Number(row.quantity),
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Qty" />
      ),
      cell: ({ row }) => {
        const movement = row.original;
        const qty = Number(movement.quantity);
        const sign =
          movement.type === 'RECEIPT' || movement.type === 'RETURN'
            ? '+'
            : movement.type === 'SALE'
            ? '-'
            : qty > 0
            ? '+'
            : '';

        const isPositive = qty > 0 && ['RECEIPT', 'RETURN'].includes(movement.type);
        const isNegative = qty < 0 || movement.type === 'SALE';

        return (
          <span
            className={`text-xs font-semibold ${
              isPositive ? 'text-emerald-600' : isNegative ? 'text-destructive' : 'text-foreground'
            }`}
          >
            {sign}{qty}
          </span>
        );
      },
    },
    {
      id: 'locations',
      accessorFn: (row) =>
        row.type === 'TRANSFER'
          ? `${row.from_warehouse} -> ${row.to_warehouse}`
          : row.to_warehouse || row.from_warehouse || '-',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Locations" />
      ),
      cell: ({ row }) => {
        const movement = row.original;
        if (movement.type === 'TRANSFER') {
          return (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="truncate max-w-[90px]" title="From Warehouse">
                {movement.from_warehouse}
              </span>
              <ArrowRightLeft className="size-3 shrink-0" />
              <span className="truncate max-w-[90px]" title="To Warehouse">
                {movement.to_warehouse}
              </span>
            </span>
          );
        }
        return (
          <span className="truncate max-w-[160px] text-xs text-muted-foreground block">
            {movement.to_warehouse || movement.from_warehouse || '-'}
          </span>
        );
      },
    },
    {
      accessorKey: 'user_name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="User" />
      ),
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {row.getValue('user_name') || '-'}
        </span>
      ),
    },
    {
      accessorKey: 'reference',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Reference" />
      ),
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground font-mono">
          {row.getValue('reference') || '-'}
        </span>
      ),
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Date" />
      ),
      cell: ({ row }) => {
        const dateStr = row.getValue('created_at') as string;
        const d = new Date(dateStr);
        return (
          <div className="flex flex-col text-xs text-muted-foreground">
            <span>{d.toLocaleDateString()}</span>
            <span className="text-[11px] text-muted-foreground/70">
              {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        );
      },
    },
  ], []);

  return (
    <DataTable
      columns={columns}
      data={movements}
      searchKey="variant_sku"
      searchPlaceholder="Filter movements by SKU..."
      emptyMessage="No movements recorded."
    />
  );
}
