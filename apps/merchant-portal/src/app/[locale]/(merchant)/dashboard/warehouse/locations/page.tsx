'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { WarehouseLocationsTable } from '@/components/features/warehouse/WarehouseLocationsTable';
import { WarehouseDialog } from '@/components/features/warehouse/WarehouseDialog';

export default function WarehouseLocationsPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Locations & Facilities
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Manage physical warehouses, distribution depots, and retail storage locations.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsAddDialogOpen(true)}
          className="h-8 px-3 rounded-md text-xs font-medium gap-1.5"
        >
          <Plus className="size-3.5" />
          <span>Add Location</span>
        </Button>
      </div>

      {/* Locations Table */}
      <WarehouseLocationsTable />

      {/* Creation Modal */}
      <WarehouseDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />
    </div>
  );
}
