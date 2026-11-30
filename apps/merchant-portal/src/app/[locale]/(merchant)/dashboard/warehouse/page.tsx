'use client';

import * as React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  Building2, 
  ArrowLeftRight, 
  PackagePlus, 
  Boxes, 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  MapPin, 
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Layers,
  Search
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table-column-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { Warehouse, fetchWarehouses, deleteWarehouse } from '@/api/inventory/warehouses';
import { Stock, stockService } from '@/api/inventory/stocks';
import { StockMovement } from '@/api/inventory/movements';
import { useStocks } from '@/hooks/useStocks';
import { useMovements } from '@/hooks/useMovements';

import { WarehouseDialog } from '@/components/features/warehouse/WarehouseDialog';
import { StockTransferDialog } from '@/components/features/warehouse/StockTransferDialog';
import { StockReceiptDialog } from '@/components/features/warehouse/StockReceiptDialog';
import { QuickAdjustPopover } from '@/components/features/inventory/stock/QuickAdjustPopover';

export default function WarehousePage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState('locations');

  // Dialog states
  const [isWarehouseDialogOpen, setIsWarehouseDialogOpen] = React.useState(false);
  const [editingWarehouse, setEditingWarehouse] = React.useState<Warehouse | null>(null);
  const [warehouseToDelete, setWarehouseToDelete] = React.useState<Warehouse | null>(null);

  const [isTransferDialogOpen, setIsTransferDialogOpen] = React.useState(false);
  const [transferFromWarehouseId, setTransferFromWarehouseId] = React.useState<string | undefined>();

  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = React.useState(false);
  const [receiptWarehouseId, setReceiptWarehouseId] = React.useState<string | undefined>();

  // Filter state for Stock by Location tab
  const [selectedStockLocation, setSelectedStockLocation] = React.useState<string>('all');

  // Queries
  const { data: warehouses = [], isLoading: isLoadingWarehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const { data: allStocks = [], isLoading: isLoadingStocks } = useStocks();
  const { data: allMovements = [], isLoading: isLoadingMovements } = useMovements();

  // Metrics computation
  const metrics = React.useMemo(() => {
    const totalFacilities = warehouses.length;
    const activeFacilities = warehouses.filter((w) => w.is_active).length;

    const totalUnits = allStocks.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const lowStockCount = allStocks.filter((item) => Number(item.quantity || 0) <= 5).length;
    const transfersCount = allMovements.filter((m) => m.type === 'TRANSFER').length;

    return {
      totalFacilities,
      activeFacilities,
      totalUnits,
      lowStockCount,
      transfersCount,
    };
  }, [warehouses, allStocks, allMovements]);

  // Mutations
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

  const handleDeleteLocation = () => {
    if (!warehouseToDelete) return;
    deleteMutation.mutate(warehouseToDelete.id);
  };

  const openCreateLocation = () => {
    setEditingWarehouse(null);
    setIsWarehouseDialogOpen(true);
  };

  const openEditLocation = (wh: Warehouse) => {
    setEditingWarehouse(wh);
    setIsWarehouseDialogOpen(true);
  };

  const openTransferFromLocation = (whId: string) => {
    setTransferFromWarehouseId(whId);
    setIsTransferDialogOpen(true);
  };

  const viewLocationStock = (whId: string) => {
    setSelectedStockLocation(whId);
    setActiveTab('stock');
  };

  // Helper map of warehouse id -> warehouse name
  const warehouseNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    warehouses.forEach((w) => map.set(w.id, w.name));
    return map;
  }, [warehouses]);

  // Tab 1: Locations Columns
  const locationColumns = React.useMemo<ColumnDef<Warehouse>[]>(() => [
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
                <DropdownMenuItem onClick={() => viewLocationStock(wh.id)} className="cursor-pointer">
                  <Boxes className="mr-2 size-3.5" />
                  <span>View Stock</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openTransferFromLocation(wh.id)} className="cursor-pointer">
                  <ArrowLeftRight className="mr-2 size-3.5" />
                  <span>Transfer Stock</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openEditLocation(wh)} className="cursor-pointer">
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
  ], []);

  // Tab 2: Transfers Columns
  const transferMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'TRANSFER'),
    [allMovements]
  );

  const transferColumns = React.useMemo<ColumnDef<StockMovement>[]>(() => [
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

  // Tab 3: Receipts Columns
  const receiptMovements = React.useMemo(
    () => allMovements.filter((m) => m.type === 'RECEIPT'),
    [allMovements]
  );

  const receiptColumns = React.useMemo<ColumnDef<StockMovement>[]>(() => [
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

  // Tab 4: Stock by Location Filter & Columns
  const filteredStocks = React.useMemo(() => {
    if (selectedStockLocation === 'all') return allStocks;
    return allStocks.filter((s) => String(s.warehouse) === String(selectedStockLocation));
  }, [allStocks, selectedStockLocation]);

  const stockColumns = React.useMemo<ColumnDef<Stock>[]>(() => [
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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Warehouse Operations
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Manage multi-location inventory, stock transfers, and physical storage facilities.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setReceiptWarehouseId(undefined);
              setIsReceiptDialogOpen(true);
            }}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <PackagePlus className="size-3.5" />
            <span>Receive Stock</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTransferFromWarehouseId(undefined);
              setIsTransferDialogOpen(true);
            }}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <ArrowLeftRight className="size-3.5" />
            <span>Transfer Stock</span>
          </Button>

          <Button
            size="sm"
            onClick={openCreateLocation}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
          >
            <Plus className="size-3.5" />
            <span>Add Location</span>
          </Button>
        </div>
      </div>

      {/* KPI Stat Cards Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Locations</span>
            <Building2 className="size-3.5" />
          </div>
          <div className="text-lg font-semibold text-foreground tracking-tight">
            {metrics.totalFacilities}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {metrics.activeFacilities} Active Facilities
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Total Units</span>
            <Boxes className="size-3.5" />
          </div>
          <div className="text-lg font-semibold text-foreground tracking-tight">
            {metrics.totalUnits.toLocaleString()}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Units across all facilities
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Low Stock Alerts</span>
            <AlertTriangle className="size-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-semibold text-foreground tracking-tight">
            {metrics.lowStockCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Items under safety threshold
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border/60 bg-card">
          <div className="flex items-center justify-between text-muted-foreground mb-1">
            <span className="text-[11px] font-medium">Transfers</span>
            <ArrowLeftRight className="size-3.5" />
          </div>
          <div className="text-lg font-semibold text-foreground tracking-tight">
            {metrics.transfersCount}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Recorded movements
          </p>
        </div>
      </div>

      {/* Tab Navigation & Data Tables */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="inline-flex h-9 items-center justify-start gap-6 border-b border-border/40 bg-transparent p-0 w-full rounded-none">
          <TabsTrigger
            value="locations"
            className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1 text-xs font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground"
          >
            Locations & Facilities
          </TabsTrigger>
          <TabsTrigger
            value="transfers"
            className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1 text-xs font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground"
          >
            Stock Transfers
          </TabsTrigger>
          <TabsTrigger
            value="receipts"
            className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1 text-xs font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground"
          >
            Inbound Receipts
          </TabsTrigger>
          <TabsTrigger
            value="stock"
            className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1 text-xs font-medium text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground"
          >
            Stock by Location
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Locations Table */}
        <TabsContent value="locations" className="space-y-4 pt-1">
          <DataTable
            columns={locationColumns}
            data={warehouses}
            searchKey="name"
            searchPlaceholder="Filter locations..."
            isLoading={isLoadingWarehouses}
            emptyMessage="No storage locations found. Add your first location to get started."
          />
        </TabsContent>

        {/* Tab 2: Stock Transfers Table */}
        <TabsContent value="transfers" className="space-y-4 pt-1">
          <DataTable
            columns={transferColumns}
            data={transferMovements}
            searchKey="reference"
            searchPlaceholder="Filter transfers by reference or sku..."
            isLoading={isLoadingMovements}
            emptyMessage="No stock transfers recorded yet."
          />
        </TabsContent>

        {/* Tab 3: Inbound Receipts Table */}
        <TabsContent value="receipts" className="space-y-4 pt-1">
          <DataTable
            columns={receiptColumns}
            data={receiptMovements}
            searchKey="reference"
            searchPlaceholder="Filter receipts by reference or sku..."
            isLoading={isLoadingMovements}
            emptyMessage="No inbound stock receipts recorded yet."
          />
        </TabsContent>

        {/* Tab 4: Stock by Location Table */}
        <TabsContent value="stock" className="space-y-4 pt-1">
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
            columns={stockColumns}
            data={filteredStocks}
            searchKey="sku"
            searchPlaceholder="Filter inventory by sku or location..."
            isLoading={isLoadingStocks}
            emptyMessage="No inventory records found for this location."
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <WarehouseDialog
        open={isWarehouseDialogOpen}
        onOpenChange={setIsWarehouseDialogOpen}
        warehouse={editingWarehouse}
      />

      <StockTransferDialog
        open={isTransferDialogOpen}
        onOpenChange={setIsTransferDialogOpen}
        defaultFromWarehouseId={transferFromWarehouseId}
      />

      <StockReceiptDialog
        open={isReceiptDialogOpen}
        onOpenChange={setIsReceiptDialogOpen}
        defaultWarehouseId={receiptWarehouseId}
      />

      {/* Delete Confirmation Alert Dialog */}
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
            <AlertDialogCancel className="h-8 px-3 text-xs rounded-md">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLocation}
              className="h-8 px-3 text-xs rounded-md bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Delete Location
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
