'use client';

import * as React from 'react';
import { ArrowLeftRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { WarehouseTransfersTable } from '@/components/features/warehouse/WarehouseTransfersTable';
import { StockTransferDialog } from '@/components/features/warehouse/StockTransferDialog';

export default function WarehouseTransfersPage() {
  const [isTransferDialogOpen, setIsTransferDialogOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Stock Transfers
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Audit and execute inventory transfers between physical locations.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsTransferDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
        >
          <ArrowLeftRight className="size-3.5" />
          <span>Transfer Stock</span>
        </Button>
      </div>

      {/* Transfers Table */}
      <WarehouseTransfersTable />

      {/* Transfer Dialog */}
      <StockTransferDialog
        open={isTransferDialogOpen}
        onOpenChange={setIsTransferDialogOpen}
      />
    </div>
  );
}
