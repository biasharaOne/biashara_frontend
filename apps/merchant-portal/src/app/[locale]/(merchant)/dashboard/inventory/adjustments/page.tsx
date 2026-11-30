'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';

import { StockMovement } from '@/api/inventory/movements';
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useMovements } from '@/hooks/useMovements';
import { StockAdjustmentDialog } from '@/components/features/inventory/adjustments/StockAdjustmentDialog';

export default function InventoryAdjustmentsPage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const { data: allMovements = [], isLoading: isLoadingMovements } = useMovements(undefined, undefined, 'ADJUSTMENT');
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const warehouseNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    warehouses.forEach((w) => map.set(w.id, w.name));
    return map;
  }, [warehouses]);

  const adjustmentMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'ADJUSTMENT'),
    [allMovements]
  );

  const formatReason = (reason?: string) => {
    switch (reason) {
      case 'DAMAGE':
        return 'Damaged Goods';
      case 'LOSS':
        return 'Lost or Stolen';
      case 'EXPIRED':
        return 'Expired Stock';
      case 'CORRECTION':
        return 'Count Discrepancy';
      default:
        return 'Inventory Correction';
    }
  };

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
              {m.reference || 'Stock Adjustment'}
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
      id: 'location',
      header: () => <span>Storage Location</span>,
      cell: ({ row }) => {
        const m = row.original;
        const whId = m.from_warehouse || m.to_warehouse;
        const name = whId ? warehouseNameMap.get(whId) || whId : 'General';
        return <span className="text-xs text-muted-foreground">{name}</span>;
      },
    },
    {
      id: 'reason',
      header: () => <span>Reason</span>,
      cell: ({ row }) => {
        const reason = row.original.metadata?.reason;
        return (
          <span className="text-xs font-medium text-foreground">
            {formatReason(reason)}
          </span>
        );
      },
    },
    {
      id: 'quantity',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Quantity Adjusted" />,
      cell: ({ row }) => {
        const m = row.original;
        const qty = Number(m.quantity || 0);
        const isDeduction = Boolean(m.from_warehouse);
        const signedQty = isDeduction ? -qty : qty;

        return (
          <span
            className={`text-xs font-medium ${
              isDeduction ? 'text-destructive' : 'text-emerald-600'
            }`}
          >
            {isDeduction ? `${signedQty} units` : `+${signedQty} units`}
          </span>
        );
      },
    },
    {
      accessorKey: 'user_name',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Recorded By" />,
      cell: ({ row }) => {
        const user = row.getValue('user_name') as string;
        return <span className="text-xs text-muted-foreground">{user || '-'}</span>;
      },
    },
  ], [warehouseNameMap]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Stock Adjustments
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Audit and record physical stock shrinkage, damage, loss, and count discrepancies.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
        >
          <Plus className="size-3.5" />
          <span>Record Adjustment</span>
        </Button>
      </div>

      {/* Adjustments Table */}
      <DataTable
        columns={columns}
        data={adjustmentMovements}
        searchKey="reference"
        searchPlaceholder="Filter adjustments by reference or sku..."
        isLoading={isLoadingMovements}
        emptyMessage="No stock adjustments recorded yet."
      />

      {/* Adjustment Dialog */}
      <StockAdjustmentDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
}
