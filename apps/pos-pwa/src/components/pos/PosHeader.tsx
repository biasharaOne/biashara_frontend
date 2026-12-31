'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { usePosStore } from '@/store/usePosStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Lock, LogOut, Moon, RefreshCw, Settings, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { PosTerminalSettings } from '@/components/pos/PosTerminalSettings';
import {
  detectLocalPosIdentity,
  readPosDeviceSettings,
  registerOrSyncPosDevice,
  savePosDeviceSettings,
} from '@/lib/terminal';

type TerminalStatus =
  | 'waiting'
  | 'checking'
  | 'online'
  | 'manager_required'
  | 'agent_unavailable'
  | 'error';

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'C'
  );
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function PosHeader() {
  const { user, tenantContext, bootstrapTenantData, lockTerminal, logout } =
    useCashierAuthStore();
  const { edgeState, isSyncingCatalog, loadCatalog, products, setEdgeState } = usePosStore();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [terminalStatus, setTerminalStatus] = React.useState<TerminalStatus>('waiting');
  const [terminalStatusDetail, setTerminalStatusDetail] = React.useState('');
  const userId = user?.id;
  const defaultDeviceName = `${tenantContext.business_name || user?.store_name || 'Biashara'} POS`;

  const isOnline = edgeState === 'ONLINE_EDGE';
  const cashierName = user?.full_name || user?.name || user?.username || 'Cashier';
  const terminalStatusLabel =
    terminalStatus === 'online'
      ? 'Terminal online'
      : terminalStatus === 'checking'
        ? 'Checking terminal'
        : terminalStatus === 'manager_required'
          ? 'Manager registration required'
          : terminalStatus === 'agent_unavailable'
            ? 'Hardware ID unavailable'
            : terminalStatus === 'waiting'
              ? 'Waiting for sign-in'
              : 'Terminal sync error';

  React.useEffect(() => {
    if (!userId) return;

    let active = true;
    let syncInFlight = false;
    const syncTerminal = async () => {
      if (syncInFlight) return;

      syncInFlight = true;
      setTerminalStatus('checking');
      setTerminalStatusDetail('');
      try {
        const saved = readPosDeviceSettings(defaultDeviceName);
        let macAddress = saved.mac_address;
        let identitySource: 'agent' | 'manual' = saved.identity_source || 'manual';
        try {
          const identity = await detectLocalPosIdentity();
          macAddress = identity.mac_address;
          identitySource = 'agent';
        } catch (error: unknown) {
          if (!macAddress || saved.identity_source === 'agent') throw error;
        }

        if (!active) return;
        const settings = {
          id: saved.mac_address === macAddress ? saved.id : undefined,
          name: saved.name || defaultDeviceName,
          mac_address: macAddress,
          identity_source: identitySource,
        };
        savePosDeviceSettings(settings);

        const response = await registerOrSyncPosDevice(settings);
        if (!active) return;
        if (response.error || !response.data) {
          setTerminalStatus(
            response.status === 403 &&
              response.error?.includes('owner, admin, or manager')
              ? 'manager_required'
              : 'error',
          );
          setTerminalStatusDetail(response.error || 'Could not register this POS terminal.');
          if (response.status === 0) setEdgeState('OFFLINE_LOCAL');
          else setEdgeState('ONLINE_EDGE');
          return;
        }

        savePosDeviceSettings({
          id: response.data.id,
          name: response.data.name,
          mac_address: response.data.mac_address,
          identity_source: identitySource,
        });
        setTerminalStatus('online');
        setEdgeState('ONLINE_EDGE');
      } catch (error: unknown) {
        if (!active) return;
        setTerminalStatus('agent_unavailable');
        setTerminalStatusDetail(
          error instanceof Error ? error.message : 'Could not detect this POS hardware.',
        );
      } finally {
        syncInFlight = false;
      }
    };

    const syncWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncTerminal();
      }
    };

    void syncTerminal();
    const interval = window.setInterval(() => void syncTerminal(), 60_000);
    window.addEventListener('focus', syncWhenVisible);
    document.addEventListener('visibilitychange', syncWhenVisible);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', syncWhenVisible);
      document.removeEventListener('visibilitychange', syncWhenVisible);
    };
  }, [userId, defaultDeviceName, setEdgeState]);

  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleSync = () => {
    bootstrapTenantData();
    loadCatalog();
  };

  return (
    <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b bg-card px-2 sm:gap-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0 rounded-full p-0 sm:h-10 sm:w-10"
                aria-label={`Cashier profile: ${cashierName}`}
              >
                <Avatar className="h-8 w-8 ring-1 ring-border sm:h-9 sm:w-9">
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(cashierName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={8} className="w-72">
              <div className="flex items-center gap-3 p-2">
                <Avatar className="h-11 w-11 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(cashierName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{cashierName}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email || user.username}
                  </p>
                </div>
              </div>
              <div className="px-2 pb-2 text-xs text-muted-foreground">
                <p>{user.role ? formatRole(user.role) : 'Cashier'}</p>
                <p className="mt-1 truncate">
                  {user.store_name || tenantContext.business_name}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={logout}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">
            {tenantContext.business_name || user?.store_name || 'Biashara POS'}
          </p>
          <p className="hidden text-[11px] leading-4 text-muted-foreground sm:block">
            Point of sale
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <span
          className="inline-flex h-8 items-center gap-2 rounded-full border px-2 text-xs text-muted-foreground sm:h-9 sm:px-2.5"
          title={terminalStatusDetail || 'POS hardware identity'}
          aria-label={`Terminal status: ${terminalStatusLabel}`}
          aria-live="polite"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              terminalStatus === 'online'
                ? 'bg-emerald-500'
                : terminalStatus === 'checking' || terminalStatus === 'waiting'
                  ? 'bg-amber-500 animate-pulse'
                  : 'bg-pos-warning'
            }`}
          />
          <span className="hidden md:inline">
            {terminalStatusLabel}
          </span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 sm:h-9 sm:w-9"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          title="Toggle dark mode"
          aria-label="Toggle dark mode"
        >
          {mounted && resolvedTheme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </Button>

        {user ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 sm:h-9 sm:w-9"
              onClick={handleSync}
              disabled={isSyncingCatalog}
              title="Sync POS data"
              aria-label="Sync POS data"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncingCatalog ? 'animate-spin' : ''}`}
              />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 sm:h-9 sm:w-9"
              onClick={() => setSettingsOpen(true)}
              title="POS terminal settings"
              aria-label="POS terminal settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 sm:h-9 sm:w-9"
              onClick={lockTerminal}
              title="Lock terminal (Esc)"
              aria-label="Lock terminal"
            >
              <Lock className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : null}
      </div>
      {settingsOpen ? (
        <PosTerminalSettings
          onOpenChange={setSettingsOpen}
          defaultName={defaultDeviceName}
        />
      ) : null}
    </header>
  );
}
