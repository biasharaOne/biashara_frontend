'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { usePosStore } from '@/store/usePosStore';
import { Button } from '@/components/ui/button';
import { Lock, LogOut, RefreshCw } from 'lucide-react';

export function PosHeader() {
  const { user, tenantContext, bootstrapTenantData, lockTerminal, logout } =
    useCashierAuthStore();
  const { edgeState, isSyncingCatalog, loadCatalog, products } = usePosStore();

  const isOnline = edgeState === 'ONLINE_EDGE';

  const handleSync = () => {
    bootstrapTenantData();
    loadCatalog();
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b bg-card px-4">
      {/* Left: Store + Active Cashier */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="truncate text-sm font-semibold tracking-tight">
          {tenantContext.business_name || user?.store_name || 'Biashara POS'}
        </span>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          · {user?.full_name || user?.username || 'Cashier'}
        </span>
      </div>

      {/* Right: Sync Status + Controls */}
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <span
            className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}
          />
          {isOnline ? 'Online' : 'Offline'}
          <span className="hidden sm:inline">· {products.length} items</span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSync}
          disabled={isSyncingCatalog}
          title="Sync catalog, stock & POS settings"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncingCatalog ? 'animate-spin' : ''}`} />
          <span className="ml-1.5 hidden sm:inline">Sync</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={lockTerminal}
          title="Lock Terminal (Esc)"
        >
          <Lock className="h-3.5 w-3.5" />
          <span className="ml-1.5 hidden sm:inline">Lock</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={logout}
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </header>
  );
}
