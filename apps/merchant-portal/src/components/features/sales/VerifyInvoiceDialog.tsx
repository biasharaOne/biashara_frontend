'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { useVerifyInvoice } from '@/hooks/useInvoices';

interface VerifyInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VerifyInvoiceDialog({ open, onOpenChange }: VerifyInvoiceDialogProps) {
  const t = useTranslations('Sales.Invoices');
  const verifyInvoice = useVerifyInvoice();
  const [file, setFile] = React.useState<File | null>(null);
  const [result, setResult] = React.useState<{ authentic: boolean; message: string } | null>(null);

  React.useEffect(() => {
    if (!open) {
      setFile(null);
      setResult(null);
    }
  }, [open]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    try {
      const res = await verifyInvoice.mutateAsync(file);
      setResult({
        authentic: res.authentic,
        message: res.invoice
          ? t('verifyDialog.authentic', { number: res.invoice.number })
          : res.message,
      });
    } catch {
      setResult({
        authentic: false,
        message: t('verifyDialog.invalid'),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('verifyDialog.title')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('verifyDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleVerify} className="space-y-3.5 pt-1">
          <div className="space-y-1">
            <Label className="text-xs font-medium text-foreground">
              {t('verifyDialog.fileLabel')}
            </Label>
            <Input
              type="file"
              accept=".pdf,.xlsx"
              className="h-9 text-xs rounded-md border-border/60 cursor-pointer"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setResult(null);
              }}
            />
          </div>

          {result && (
            <div
              className={`rounded-md border p-3 text-xs flex items-center gap-2 ${
                result.authentic
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
              }`}
            >
              {result.authentic ? (
                <ShieldCheck className="size-4 shrink-0" />
              ) : (
                <ShieldAlert className="size-4 shrink-0" />
              )}
              <span>{result.message}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-3 text-xs rounded-md border-border/60"
              onClick={() => onOpenChange(false)}
            >
              {t('verifyDialog.cancel')}
            </Button>
            <Button
              type="submit"
              size="sm"
              className="h-8 px-3 text-xs rounded-md"
              disabled={!file || verifyInvoice.isPending}
            >
              {verifyInvoice.isPending
                ? t('verifyDialog.verifying')
                : t('verifyDialog.submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
