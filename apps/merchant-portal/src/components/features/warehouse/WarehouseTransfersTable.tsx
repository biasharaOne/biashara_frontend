'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';

import { StockMovement } from '@/api/inventory/movements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useMovements } from '@/hooks/useMovements';

export function WarehouseTransfersTable() {
  const { data: allMovements = [], isLoading: isLoadingMovements } = useMovements();
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const warehouseNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    warehouses.forEach((w) => map.set(w.id, w.name));
    return map;
  }, [warehouses]);

  const transferMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'TRANSFER'),
    [allMovements]
  );

  const columns = React.useMemo<ColumnDef<StockMovement>[]>(() => [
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
      id: 'reference',
      accessorFn: (row) => `${row.reference || ''} ${row.variant_sku || ''}`,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Reference & Date" />,
      cell: ({ row }) => {
        const m = row.original;
        const dateStr = m.created_at ? new Date(m.created_at).toLocaleDateString() : '-';
        return (
          <div>
            <p className="font-medium text-xs text-foreground leading-none">
              {m.reference || 'Transfer'}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{dateStr}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'variant_sku',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product Sku" />,
      cell: ({ row }) => {
        const sku = row.getValue('variant_sku') as string;
        return (
          <span className="text-xs font-mono text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded border border-border/40">
            {sku || '-'}
          </span>
        );
      },
    },
    {
      id: 'route',
      header: () => <span>Transfer Route</span>,
      cell: ({ row }) => {
        const m = row.original;
        const fromName = m.from_warehouse ? warehouseNameMap.get(m.from_warehouse) || 'Origin' : 'External';
        const toName = m.to_warehouse ? warehouseNameMap.get(m.to_warehouse) || 'Destination' : 'External';
        return (
          <div className="flex items-center gap-1.5 text-xs text-foreground">
            <span className="font-medium">{fromName}</span>
            <ArrowRight className="size-3 text-muted-foreground" />
            <span className="font-medium">{toName}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'quantity',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Quantity" />,
      cell: ({ row }) => {
        const qty = String(row.getValue('quantity') ?? '0');
        return <span className="text-xs font-medium text-foreground">{qty} units</span>;
      },
    },
    {
      accessorKey: 'user_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Operator" />,
      cell: ({ row }) => {
        const user = row.getValue('user_name') as string;
        return <span className="text-xs text-muted-foreground">{user || '-'}</span>;
      },
    },
  ], [warehouseNameMap]);

  return (
    <DataTable
      columns={columns}
      data={transferMovements}
      searchKey="reference"
      searchPlaceholder="Filter transfers by reference or sku..."
      isLoading={isLoadingMovements}
      emptyMessage="No stock transfers recorded yet."
    />
  );
}
