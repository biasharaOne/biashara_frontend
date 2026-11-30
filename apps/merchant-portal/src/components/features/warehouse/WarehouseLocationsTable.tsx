'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  Building2, 
  ArrowLeftRight, 
  Boxes, 
  MoreHorizontal, 
  Edit, 
  Trash2 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import { Warehouse, fetchWarehouses, deleteWarehouse } from '@/api/inventory/warehouses';
import { WarehouseDialog } from './WarehouseDialog';
import { StockTransferDialog } from './StockTransferDialog';

interface WarehouseLocationsTableProps {
  onViewStock?: (warehouseId: string) => void;
  onTransferFrom?: (warehouseId: string) => void;
}

export function WarehouseLocationsTable({
  onViewStock,
  onTransferFrom,
}: WarehouseLocationsTableProps) {
  const queryClient = useQueryClient();

  const [editingWarehouse, setEditingWarehouse] = React.useState<Warehouse | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
  const [warehouseToDelete, setWarehouseToDelete] = React.useState<Warehouse | null>(null);

  const [transferWhId, setTransferWhId] = React.useState<string | undefined>();
  const [isTransferOpen, setIsTransferOpen] = React.useState(false);

  const { data: warehouses = [], isLoading } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWarehouse,
    onSuccess: () => {
      toast.success('Location deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      setWarehouseToDelete(null);
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to delete location';
      toast.error(message);
      setWarehouseToDelete(null);
    },
  });

  const handleTransfer = (whId: string) => {
    if (onTransferFrom) {
      onTransferFrom(whId);
    } else {
      setTransferWhId(whId);
      setIsTransferOpen(true);
    }
  };

  const columns = React.useMemo<ColumnDef<Warehouse>[]>(() => [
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
      id: 'name',
      accessorFn: (row) => `${row.name} ${row.code || ''}`,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Location Name" />,
      cell: ({ row }) => {
        const wh = row.original;
        return (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-md bg-muted/50 border border-border/40 flex items-center justify-center text-muted-foreground shrink-0">
              <Building2 className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="font-medium text-xs text-foreground leading-none">{wh.name}</p>
              {wh.code ? (
                <span className="text-[11px] font-mono text-muted-foreground mt-0.5 inline-block">
                  {wh.code}
                </span>
              ) : null}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'address',
      header: ({ column }) => <DataTableColumnHeader column={column} title="Physical Address" />,
      cell: ({ row }) => {
        const addr = row.getValue('address') as string;
        return (
          <span className="text-xs text-muted-foreground truncate max-w-[280px] inline-block">
            {addr || '-'}
          </span>
        );
      },
    },
    {
      id: 'status',
      accessorFn: (row) => (row.is_active ? 'Active' : 'Inactive'),
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => {
        const isActive = row.original.is_active;
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-emerald-500' : 'bg-muted-foreground/40'
              }`}
            />
            {isActive ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const wh = row.original;
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-7 w-7 p-0 rounded-md">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="text-xs">
                {onViewStock ? (
                  <DropdownMenuItem onClick={() => onViewStock(wh.id)} className="cursor-pointer">
                    <Boxes className="mr-2 size-3.5" />
                    <span>View Stock</span>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onClick={() => handleTransfer(wh.id)} className="cursor-pointer">
                  <ArrowLeftRight className="mr-2 size-3.5" />
                  <span>Transfer Stock</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setEditingWarehouse(wh);
                    setIsEditDialogOpen(true);
                  }}
                  className="cursor-pointer"
                >
                  <Edit className="mr-2 size-3.5" />
                  <span>Edit Location</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setWarehouseToDelete(wh)}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <Trash2 className="mr-2 size-3.5" />
                  <span>Delete Location</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ], [onViewStock, onTransferFrom]);

  return (
    <>
      <DataTable
        columns={columns}
        data={warehouses}
        searchKey="name"
        searchPlaceholder="Filter locations..."
        isLoading={isLoading}
        emptyMessage="No storage locations found. Add your first location to get started."
      />

      <WarehouseDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        warehouse={editingWarehouse}
      />

      <StockTransferDialog
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        defaultFromWarehouseId={transferWhId}
      />

      <AlertDialog
        open={Boolean(warehouseToDelete)}
        onOpenChange={(open) => !open && setWarehouseToDelete(null)}
      >
        <AlertDialogContent className="rounded-lg sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-semibold">Delete Location</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Are you sure you want to delete {warehouseToDelete?.name}? This action can be reversed by an administrator.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-8 px-3 text-xs rounded-md">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (warehouseToDelete) deleteMutation.mutate(warehouseToDelete.id);
              }}
              className="h-8 px-3 text-xs rounded-md bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Delete Location
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
