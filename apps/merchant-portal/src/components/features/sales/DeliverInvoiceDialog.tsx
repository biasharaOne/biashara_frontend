'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

import { InvoiceRecord } from '@/api/sales/invoices';
import { useDeliverInvoice } from '@/hooks/useInvoices';

const deliverSchema = z.object({
  channel: z.enum(['email', 'whatsapp']),
  recipient: z.string().min(3),
});

type DeliverFormValues = z.infer<typeof deliverSchema>;

interface DeliverInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: InvoiceRecord | null;
}

export function DeliverInvoiceDialog({
  open,
  onOpenChange,
  invoice,
}: DeliverInvoiceDialogProps) {
  const t = useTranslations('Sales.Invoices');
  const deliverInvoice = useDeliverInvoice();

  const form = useForm<DeliverFormValues>({
    resolver: zodResolver(deliverSchema),
    defaultValues: {
      channel: 'whatsapp',
      recipient: '',
    },
  });

  if (!invoice) return null;

  const onSubmit = async (values: DeliverFormValues) => {
    await deliverInvoice.mutateAsync({
      id: invoice.id,
      data: {
        channel: values.channel,
        recipient: values.recipient.trim(),
      },
    });
    toast.success(t('deliverDialog.success'));
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('deliverDialog.title', { number: invoice.number })}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('deliverDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
            <FormField
              control={form.control}
              name="channel"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('deliverDialog.channel')}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="whatsapp" className="text-xs">
                        {t('deliverDialog.whatsapp')}
                      </SelectItem>
                      <SelectItem value="email" className="text-xs">
                        {t('deliverDialog.email')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="recipient"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('deliverDialog.recipient')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('deliverDialog.recipientPlaceholder')}
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs rounded-md border-border/60"
                onClick={() => onOpenChange(false)}
              >
                {t('deliverDialog.cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3 text-xs rounded-md"
                disabled={deliverInvoice.isPending}
              >
                {deliverInvoice.isPending ? t('deliverDialog.sending') : t('deliverDialog.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
