'use client';

import * as React from 'react';
import { PackagePlus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { WarehouseReceiptsTable } from '@/components/features/warehouse/WarehouseReceiptsTable';
import { StockReceiptDialog } from '@/components/features/warehouse/StockReceiptDialog';

export default function WarehouseReceiptsPage() {
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Inbound Receipts
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Record incoming goods receipts, supplier shipments, and storage intake.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsReceiptDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
        >
          <PackagePlus className="size-3.5" />
          <span>Receive Stock</span>
        </Button>
      </div>

      {/* Receipts Table */}
      <WarehouseReceiptsTable />

      {/* Receipt Dialog */}
      <StockReceiptDialog
        open={isReceiptDialogOpen}
        onOpenChange={setIsReceiptDialogOpen}
      />
    </div>
  );
}
