'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Delete, Lock, LogOut } from 'lucide-react';

export function CashierPinModal() {
  const {
    user,
    isAuthenticated,
    isLocked,
    isLoading,
    error,
    tenantContext,
    loginWithPin,
    loginWithPassword,
    unlockWithPin,
    logout,
  } = useCashierAuthStore();

  const [mode, setMode] = React.useState<'pin' | 'password'>('pin');
  const [identifier, setIdentifier] = React.useState('');
  const [pin, setPin] = React.useState('');
  const [password, setPassword] = React.useState('');

  const showScreen = !isAuthenticated || isLocked;

  React.useEffect(() => {
    if (showScreen) {
      setPin('');
      setPassword('');
    }
  }, [showScreen]);

  if (!showScreen) return null;

  const handleDigit = (digit: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked && user) {
      await unlockWithPin(pin);
      return;
    }
    if (mode === 'pin') {
      await loginWithPin(identifier.trim(), pin);
    } else {
      await loginWithPassword(identifier.trim(), password);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm rounded-lg border bg-card p-6">
        {/* Header */}
        <div className="mb-5 text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-md border bg-muted/40">
            <Lock className="h-4 w-4 text-foreground" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            {isLocked ? 'Terminal Locked' : tenantContext.business_name || 'Biashara POS'}
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isLocked && user
              ? `Enter PIN for ${user.full_name || user.username}`
              : 'Sign in with your cashier PIN or manager password'}
          </p>
        </div>

        {/* Mode Switcher (only on fresh login) */}
        {!isLocked ? (
          <div className="mb-4 grid grid-cols-2 rounded-md border bg-muted/30 p-0.5">
            <button
              type="button"
              onClick={() => setMode('pin')}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'pin'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Cashier PIN
            </button>
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'password'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Manager Password
            </button>
          </div>
        ) : null}

        {error ? (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLocked ? (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                {mode === 'pin' ? 'Username or Email' : 'Email or Username'}
              </label>
              <Input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={mode === 'pin' ? 'cashier1' : 'owner@shop.com'}
                autoComplete="username"
                required
              />
            </div>
          ) : null}

          {isLocked || mode === 'pin' ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">PIN Code</label>
                <Input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••"
                  className="text-center text-lg tracking-[0.4em] font-mono"
                  required
                />
              </div>

              {/* Minimalist Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => (key === 'C' ? setPin('') : handleDigit(key))}
                    className="h-11 rounded-md border bg-background text-sm font-medium hover:bg-muted/50 active:bg-muted transition-colors"
                  >
                    {key}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="flex h-11 items-center justify-center rounded-md border bg-background hover:bg-muted/50 active:bg-muted transition-colors"
                  aria-label="Backspace"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || ((isLocked || mode === 'pin') && pin.length < 4)}
          >
            {isLoading ? 'Verifying...' : isLocked ? 'Unlock Terminal' : 'Sign In to POS'}
          </Button>
        </form>

        {isLocked ? (
          <div className="mt-4 border-t pt-3 text-center">
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              Switch Cashier / Sign Out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
