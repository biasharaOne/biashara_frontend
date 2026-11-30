'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Building2, 
  ArrowLeftRight, 
  PackagePlus, 
  Boxes, 
  Plus, 
  AlertTriangle 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useStocks } from '@/hooks/useStocks';
import { useMovements } from '@/hooks/useMovements';

import { WarehouseLocationsTable } from '@/components/features/warehouse/WarehouseLocationsTable';
import { WarehouseTransfersTable } from '@/components/features/warehouse/WarehouseTransfersTable';
import { WarehouseReceiptsTable } from '@/components/features/warehouse/WarehouseReceiptsTable';
import { WarehouseStockTable } from '@/components/features/warehouse/WarehouseStockTable';

import { WarehouseDialog } from '@/components/features/warehouse/WarehouseDialog';
import { StockTransferDialog } from '@/components/features/warehouse/StockTransferDialog';
import { StockReceiptDialog } from '@/components/features/warehouse/StockReceiptDialog';

export default function WarehousePage() {
  const [activeTab, setActiveTab] = React.useState('locations');

  // Dialog states for top action triggers
  const [isAddLocationOpen, setIsAddLocationOpen] = React.useState(false);
  const [isTransferOpen, setIsTransferOpen] = React.useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = React.useState(false);

  // Selected location for stock drill-down
  const [stockDrillDownWhId, setStockDrillDownWhId] = React.useState<string>('all');

  // Queries for top KPI bar
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const { data: allStocks = [] } = useStocks();
  const { data: allMovements = [] } = useMovements();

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

  const handleViewLocationStock = (whId: string) => {
    setStockDrillDownWhId(whId);
    setActiveTab('stock');
  };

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
            onClick={() => setIsReceiptOpen(true)}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <PackagePlus className="size-3.5" />
            <span>Receive Stock</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTransferOpen(true)}
            className="h-8 px-3 rounded-md text-xs font-medium gap-1.5 border-border/60"
          >
            <ArrowLeftRight className="size-3.5" />
            <span>Transfer Stock</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setIsAddLocationOpen(true)}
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

        <TabsContent value="locations" className="space-y-4 pt-1">
          <WarehouseLocationsTable onViewStock={handleViewLocationStock} />
        </TabsContent>

        <TabsContent value="transfers" className="space-y-4 pt-1">
          <WarehouseTransfersTable />
        </TabsContent>

        <TabsContent value="receipts" className="space-y-4 pt-1">
          <WarehouseReceiptsTable />
        </TabsContent>

        <TabsContent value="stock" className="space-y-4 pt-1">
          <WarehouseStockTable initialLocationId={stockDrillDownWhId} />
        </TabsContent>
      </Tabs>

      {/* Operational Dialogs */}
      <WarehouseDialog
        open={isAddLocationOpen}
        onOpenChange={setIsAddLocationOpen}
      />

      <StockTransferDialog
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
      />

      <StockReceiptDialog
        open={isReceiptOpen}
        onOpenChange={setIsReceiptOpen}
      />
    </div>
  );
}
