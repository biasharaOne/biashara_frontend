'use client';

import * as React from 'react';
import { Warehouse, Boxes } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function WarehousePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Warehouse
          </h1>
        </div>
      </div>

      <Card className="rounded-lg border border-border/60 bg-card shadow-none">
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-border/60 rounded-lg bg-muted/10">
            <div className="size-10 rounded-md bg-muted/60 text-foreground flex items-center justify-center mb-3">
              <Boxes className="size-5" />
            </div>
            <h3 className="font-medium text-sm text-foreground">Warehouse Operations</h3>
            <p className="text-xs text-muted-foreground max-w-sm mt-1">
              Distribution hubs, storage locations, and warehouse workflows.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
