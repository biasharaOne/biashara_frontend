'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { KeyRound, Lock, ShieldCheck, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { setStaffPin } from '@/api/team';

interface SetStaffPinDialogProps {
  targetUser: any | 'SELF' | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function SetStaffPinDialog({
  targetUser,
  open,
  onOpenChange,
  onSuccess,
}: SetStaffPinDialogProps) {
  const [pin, setPin] = React.useState('');
  const [pinConfirm, setPinConfirm] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const isSelf = targetUser === 'SELF';

  React.useEffect(() => {
    if (open) {
      setPin('');
      setPinConfirm('');
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanPin = pin.trim();
    const cleanConfirm = pinConfirm.trim();

    if (!/^\d{4}$/.test(cleanPin)) {
      setError('PIN must be exactly 4 digits.');
      return;
    }

    if (cleanPin !== cleanConfirm) {
      setError('PIN confirmation does not match.');
      return;
    }

    setIsLoading(true);
    try {
      await setStaffPin({
        user_id: isSelf ? undefined : targetUser?.id,
        pin: cleanPin,
        pin_confirm: cleanConfirm,
      });

      toast.success(
        isSelf
          ? 'Your cashier PIN has been updated successfully.'
          : `Cashier PIN for ${targetUser?.name || targetUser?.username} updated successfully.`
      );
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.pin?.[0] ||
        err?.response?.data?.pin_confirm?.[0] ||
        'Failed to set cashier PIN. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-lg p-5">
        <DialogHeader className="flex flex-col items-center text-center pb-2">
          <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-2">
            <KeyRound className="size-5" />
          </div>
          <DialogTitle className="text-base font-semibold tracking-tight">
            {isSelf ? 'My Cashier PIN' : `Set PIN for ${targetUser?.name || targetUser?.username}`}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5 max-w-[280px]">
            {isSelf
              ? 'Assign or change your personal 4-digit PIN for fast terminal access.'
              : `Assign a 4-digit numeric PIN for ${targetUser?.name || targetUser?.username} to unlock POS terminals.`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {error && (
            <div className="p-2.5 rounded-md bg-destructive/10 text-destructive text-xs font-medium">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              New 4-Digit PIN
            </label>
            <div className="relative">
              <Lock className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="pl-8 h-9 rounded-md font-mono text-center tracking-widest text-sm"
                autoFocus
                required
              />
            </div>
            <p className="text-[10px] text-muted-foreground">Numbers only (exactly 4 digits).</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Confirm New PIN
            </label>
            <div className="relative">
              <ShieldCheck className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
              <Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                placeholder="••••"
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
                className="pl-8 h-9 rounded-md font-mono text-center tracking-widest text-sm"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-md h-8 text-xs font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || pin.length !== 4 || pin !== pinConfirm}
              className="rounded-md h-8 px-4 text-xs font-medium"
            >
              {isLoading ? 'Saving PIN...' : 'Save PIN'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
