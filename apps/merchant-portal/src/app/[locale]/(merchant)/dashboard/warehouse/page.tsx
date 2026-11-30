'use client';

import * as React from 'react';
import { Warehouse, Boxes, ShieldAlert, Plus } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function WarehousePage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 max-w-7xl mx-auto">
      <PageHeader
        title="Warehouse Management"
        description="Centralized warehouse hubs, stock distribution, and storage zones."
        icon={Warehouse}
      />

      <div className="mt-6">
        <Card className="rounded-3xl border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-lg font-bold">Warehouse Operations</CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Manage your physical distribution facilities, transit zones, and storage capacity.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed rounded-2xl bg-muted/20">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
                <Boxes className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-sm">Warehouse Module Initialized</h3>
              <p className="text-xs text-muted-foreground max-w-sm mt-1">
                Navigation route established. Ready to receive custom warehouse workflows, zone assignments, and replenishment rules.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
