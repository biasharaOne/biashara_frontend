'use client';

import * as React from 'react';
import { usePosStore } from '@/store/usePosStore';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, LogOut, Maximize2, Minimize2, Radio, Server, Wifi, WifiOff } from 'lucide-react';

export function PosHeader() {
  const { edgeState, setEdgeState } = usePosStore();
  const { user, lockTerminal, logout } = useCashierAuthStore();
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Heartbeat to check local edge node status
  React.useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/v1/sync/status/', { method: 'GET' });
        if (res.ok) {
          setEdgeState('ONLINE_EDGE');
        } else {
          setEdgeState('OFFLINE_LOCAL');
        }
      } catch {
        // Fallback to local online if on biashara.local
        if (typeof window !== 'undefined' && window.location.hostname.includes('biashara.local')) {
          setEdgeState('ONLINE_EDGE');
        } else {
          setEdgeState('OFFLINE_LOCAL');
        }
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, [setEdgeState]);

  return (
    <header className="h-16 px-6 bg-card border-b border-border flex items-center justify-between select-none">
      {/* Brand & Store Information */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold tracking-tight shadow-sm">
            B1
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-primary">Biashara POS</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                OfflineBox Edge
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              {user?.store_name || 'Downtown Store #01'}
            </p>
          </div>
        </div>

        {/* Telemetry Status Pill */}
        <div className="hidden sm:flex items-center ml-4 pl-4 border-l border-border">
          {edgeState === 'ONLINE_EDGE' && (
            <Badge variant="outline" className="gap-1.5 py-1 px-2.5 bg-emerald-50 text-emerald-800 border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              <Server className="h-3.5 w-3.5" />
              <span className="font-semibold text-xs">Edge Server Online</span>
            </Badge>
          )}
          {edgeState === 'OFFLINE_LOCAL' && (
            <Badge variant="outline" className="gap-1.5 py-1 px-2.5 bg-amber-50 text-amber-800 border-amber-200">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <WifiOff className="h-3.5 w-3.5" />
              <span className="font-semibold text-xs">Offline Mode (Cached)</span>
            </Badge>
          )}
          {edgeState === 'CLOUD_SYNCING' && (
            <Badge variant="outline" className="gap-1.5 py-1 px-2.5 bg-blue-50 text-blue-800 border-blue-200">
              <Radio className="h-3.5 w-3.5 animate-spin" />
              <span className="font-semibold text-xs">Reconciling Cloud...</span>
            </Badge>
          )}
        </div>
      </div>

      {/* Cashier Info & Quick Actions */}
      <div className="flex items-center gap-3">
        {user && (
          <div className="hidden md:flex flex-col text-right pr-2">
            <span className="text-sm font-semibold text-foreground">{user.full_name || user.username}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{user.role}</span>
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={toggleFullscreen}
          className="h-9 px-3 gap-1.5 text-muted-foreground hover:text-foreground"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          <span className="hidden lg:inline text-xs font-medium">Fullscreen</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={lockTerminal}
          className="h-9 px-3 gap-1.5 text-muted-foreground hover:text-amber-600 hover:border-amber-300"
          title="Lock Terminal"
        >
          <Lock className="h-4 w-4" />
          <span className="hidden sm:inline text-xs font-semibold">Lock</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={logout}
          className="h-9 px-3 gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30"
          title="Sign Out Cashier"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline text-xs font-semibold">Logout</span>
        </Button>
      </div>
    </header>
  );
}
