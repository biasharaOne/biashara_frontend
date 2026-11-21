'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Delete, KeyRound, Lock, LogOut, ShieldCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CashierPinModal() {
  const {
    user,
    isAuthenticated,
    isLocked,
    isLoading,
    error,
    loginWithPin,
    loginWithPassword,
    unlockWithPin,
    logout,
  } = useCashierAuthStore();

  const [authMode, setAuthMode] = React.useState<'PIN' | 'PASSWORD'>('PIN');
  const [username, setUsername] = React.useState('');
  const [pin, setPin] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);

  const isOpen = !isAuthenticated || isLocked;

  React.useEffect(() => {
    if (user?.username) {
      setUsername(user.username);
    }
  }, [user]);

  const handleDigit = (digit: string) => {
    setLocalError(null);
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
    }
  };

  const handleBackspace = () => {
    setLocalError(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setLocalError(null);
    setPin('');
  };

  const handleSubmitPin = async () => {
    if (pin.length !== 4) {
      setLocalError('PIN must be exactly 4 digits.');
      return;
    }

    setLocalError(null);
    let success = false;
    if (isLocked) {
      success = await unlockWithPin(pin);
    } else {
      if (!username.trim()) {
        setLocalError('Please enter your cashier username or phone.');
        return;
      }
      success = await loginWithPin(username.trim(), pin);
    }

    if (success) {
      setPin('');
    }
  };

  const handleSubmitPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim()) {
      setLocalError('Please enter your cashier username or phone.');
      return;
    }
    if (!password) {
      setLocalError('Please enter your account password.');
      return;
    }

    setLocalError(null);
    const success = await loginWithPassword(username.trim(), password);
    if (success) {
      setPassword('');
      setPin('');
    }
  };

  const handleSwitchCashier = () => {
    logout();
    setPin('');
    setPassword('');
    setLocalError(null);
    setAuthMode('PIN');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-md p-8 rounded-3xl bg-card border border-border shadow-2xl flex flex-col items-center text-center">
        {/* Terminal Icon */}
        <div className="h-16 w-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mb-4 shadow-md">
          <Lock className="h-8 w-8" />
        </div>

        <h2 className="text-2xl font-black text-foreground tracking-tight">
          {isLocked ? 'Terminal Locked' : 'Cashier Authentication'}
        </h2>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs">
          {isLocked
            ? 'Enter your 4-digit security PIN to resume operations.'
            : authMode === 'PIN'
            ? 'Enter your 4-digit security PIN to access the terminal.'
            : 'Sign in with your cashier username and account password.'}
        </p>

        {/* Mode Selector (PIN vs Password) when not locked */}
        {!isLocked && (
          <div className="flex items-center gap-1.5 p-1 bg-secondary rounded-xl mt-4 mb-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('PIN');
                setLocalError(null);
              }}
              className={cn(
                'px-4 py-1.5 rounded-lg transition-all',
                authMode === 'PIN'
                  ? 'bg-card text-foreground shadow-xs font-bold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              4-Digit PIN
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('PASSWORD');
                setLocalError(null);
              }}
              className={cn(
                'px-4 py-1.5 rounded-lg transition-all',
                authMode === 'PASSWORD'
                  ? 'bg-card text-foreground shadow-xs font-bold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Password
            </button>
          </div>
        )}

        {/* Username identifier (editable if not locked) */}
        {!isLocked && (
          <div className="w-full mt-3 mb-2">
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Cashier username or phone"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-10 h-11 bg-background rounded-xl font-medium text-sm"
              />
            </div>
          </div>
        )}

        {isLocked && user && (
          <div className="mt-4 px-4 py-2 rounded-xl bg-secondary/80 border border-border text-xs font-semibold text-foreground">
            Current Operator: <span className="text-primary font-bold">{user.full_name || user.username}</span>
          </div>
        )}

        {(error || localError) && (
          <div className="my-3 text-xs font-semibold text-destructive px-3 py-1.5 rounded-lg bg-destructive/10 max-w-xs">
            {localError || error}
          </div>
        )}

        {/* --- PASSWORD AUTH MODE --- */}
        {!isLocked && authMode === 'PASSWORD' ? (
          <form onSubmit={handleSubmitPassword} className="w-full space-y-4 mt-2">
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="Account password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-11 bg-background rounded-xl font-medium text-sm"
                autoFocus
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading || !username.trim() || !password}
              className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold shadow-md hover:bg-primary/90 text-sm"
            >
              {isLoading ? 'Authenticating...' : 'Sign In to Terminal'}
            </Button>
          </form>
        ) : (
          /* --- PIN AUTH MODE (OR LOCKED) --- */
          <>
            {/* PIN Bubble Indicators */}
            <div className="my-5 flex items-center justify-center gap-3">
              {[0, 1, 2, 3].map((idx) => {
                const isFilled = pin.length > idx;
                return (
                  <div
                    key={idx}
                    className={cn(
                      'h-4 w-4 rounded-full border-2 transition-all duration-150',
                      isFilled
                        ? 'bg-primary border-primary scale-110'
                        : 'bg-transparent border-muted-foreground/40'
                    )}
                  />
                );
              })}
            </div>

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACKSPACE'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (key === 'CLEAR') handleClear();
                    else if (key === 'BACKSPACE') handleBackspace();
                    else handleDigit(key);
                  }}
                  className={cn(
                    'h-14 rounded-2xl text-lg font-bold font-mono transition-all active:scale-95 border border-border/80 shadow-2xs',
                    key === 'CLEAR'
                      ? 'bg-secondary text-muted-foreground text-xs hover:text-foreground'
                      : key === 'BACKSPACE'
                      ? 'bg-secondary text-muted-foreground text-xs hover:text-foreground flex items-center justify-center'
                      : 'bg-background text-foreground hover:bg-secondary'
                  )}
                >
                  {key === 'BACKSPACE' ? <Delete className="h-5 w-5" /> : key}
                </button>
              ))}
            </div>

            {/* Submit Unlock CTA */}
            <Button
              disabled={pin.length !== 4 || isLoading}
              onClick={handleSubmitPin}
              className="w-full max-w-xs h-12 rounded-xl mt-5 bg-primary text-primary-foreground font-bold shadow-md hover:bg-primary/90 text-sm"
            >
              {isLoading ? 'Verifying PIN...' : isLocked ? 'Unlock Terminal' : 'Login with PIN'}
            </Button>
          </>
        )}

        {/* Switch Cashier / Sign Out action when locked */}
        {isLocked && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSwitchCashier}
            className="mt-4 text-xs font-semibold text-muted-foreground hover:text-destructive gap-1.5"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Switch Cashier / Sign Out</span>
          </Button>
        )}
      </div>
    </div>
  );
}
