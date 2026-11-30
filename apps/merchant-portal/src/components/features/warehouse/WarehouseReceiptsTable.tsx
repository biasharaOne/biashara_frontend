'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';

import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';

import { StockMovement } from '@/api/inventory/movements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useMovements } from '@/hooks/useMovements';

export function WarehouseReceiptsTable() {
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

  const receiptMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'RECEIPT'),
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
              {m.reference || 'Inbound Receipt'}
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
      id: 'warehouse',
      header: () => <span>Receiving Location</span>,
      cell: ({ row }) => {
        const whId = row.original.to_warehouse;
        const whName = whId ? warehouseNameMap.get(whId) || whId : '-';
        return <span className="text-xs font-medium text-foreground">{whName}</span>;
      },
    },
    {
      accessorKey: 'quantity',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Quantity Received" />,
      cell: ({ row }) => {
        const qty = String(row.getValue('quantity') ?? '0');
        return <span className="text-xs font-medium text-emerald-600">+{qty} units</span>;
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
      data={receiptMovements}
      searchKey="reference"
      searchPlaceholder="Filter receipts by reference or sku..."
      isLoading={isLoadingMovements}
      emptyMessage="No inbound stock receipts recorded yet."
    />
  );
}
