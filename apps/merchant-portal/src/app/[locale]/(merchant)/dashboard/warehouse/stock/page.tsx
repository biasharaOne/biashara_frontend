'use client';

import * as React from 'react';
import { WarehouseStockTable } from '@/components/features/warehouse/WarehouseStockTable';

export default function WarehouseStockPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Stock by Location
        </h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Real-time physical stock levels and inventory balances across each facility.
        </p>
      </div>

      {/* Stock Table */}
      <WarehouseStockTable />
    </div>
  );
}
