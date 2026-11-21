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

    if (!/^\d{4,6}$/.test(cleanPin)) {
      setError('PIN must be a 4 to 6 digit numeric code.');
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
      <DialogContent className="sm:max-w-[420px] rounded-3xl p-6">
        <DialogHeader className="flex flex-col items-center text-center pb-2">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3">
            <KeyRound className="h-7 w-7" />
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight">
            {isSelf ? 'My Cashier PIN' : `Set PIN for ${targetUser?.name || targetUser?.username}`}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-1 max-w-[280px]">
            {isSelf
              ? 'Assign or change your personal 4–6 digit PIN for fast terminal access.'
              : `Assign a 4–6 digit numeric PIN for ${targetUser?.name || targetUser?.username} to unlock POS terminals.`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              New 4–6 Digit PIN
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="e.g. 1234"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="pl-9 h-11 rounded-xl font-mono text-center tracking-widest text-base"
                autoFocus
                required
              />
            </div>
            <p className="text-[11px] text-muted-foreground">Numbers only (4 to 6 digits).</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Confirm New PIN
            </label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="Confirm digits"
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
                className="pl-9 h-11 rounded-xl font-mono text-center tracking-widest text-base"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl h-11"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || pin.length < 4 || pin !== pinConfirm}
              className="rounded-xl h-11 px-6 font-bold"
            >
              {isLoading ? 'Saving PIN...' : 'Save PIN'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
