'use client';

import * as React from 'react';
import { useCashierAuthStore } from '@/store/useCashierAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Delete, KeyRound, Lock, ShieldCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CashierPinModal() {
  const {
    user,
    isAuthenticated,
    isLocked,
    isLoading,
    error,
    loginWithPin,
    unlockWithPin,
  } = useCashierAuthStore();

  const [username, setUsername] = React.useState('cashier1');
  const [pin, setPin] = React.useState('');
  const [localError, setLocalError] = React.useState<string | null>(null);

  const isOpen = !isAuthenticated || isLocked;

  React.useEffect(() => {
    if (user?.username) {
      setUsername(user.username);
    }
  }, [user]);

  const handleDigit = (digit: string) => {
    setLocalError(null);
    if (pin.length < 6) {
      const nextPin = pin + digit;
      setPin(nextPin);
      // Auto-submit on 4 digits if desired or allow up to 6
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

  const handleSubmit = async () => {
    if (pin.length < 4) {
      setLocalError('Please enter at least 4 digits.');
      return;
    }

    setLocalError(null);
    let success = false;
    if (isLocked) {
      success = await unlockWithPin(pin);
    } else {
      success = await loginWithPin(username, pin);
    }

    if (success) {
      setPin('');
    }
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
          Enter your 4–6 digit cashier security PIN to unlock the Biashara OfflineBox terminal.
        </p>

        {/* Username identifier (editable if not locked) */}
        {!isLocked && (
          <div className="w-full mt-6 mb-2">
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

        {/* PIN Bubble Indicators */}
        <div className="my-6 flex items-center justify-center gap-3">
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

        {(error || localError) && (
          <div className="mb-4 text-xs font-semibold text-destructive px-3 py-1.5 rounded-lg bg-destructive/10">
            {localError || error}
          </div>
        )}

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
          disabled={pin.length < 4 || isLoading}
          onClick={handleSubmit}
          className="w-full max-w-xs h-12 rounded-xl mt-6 bg-primary text-primary-foreground font-bold shadow-md hover:bg-primary/90 text-sm"
        >
          {isLoading ? 'Verifying PIN...' : 'Unlock Terminal'}
        </Button>
      </div>
    </div>
  );
}
