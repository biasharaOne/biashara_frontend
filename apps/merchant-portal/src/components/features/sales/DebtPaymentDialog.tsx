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

import { Customer, DebtPaymentMethod } from '@/api/sales/customers';
import { useRecordDebtPayment } from '@/hooks/useCustomers';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { formatCurrencyAmount, getTenantBaseCurrency } from '@/lib/currency';

const paymentSchema = z.object({
  amount: z.number().min(0.01),
  method: z.enum(['CASH', 'MPESA', 'AIRTEL_MONEY', 'ORANGE_MONEY', 'MOBILE_MONEY']),
  reference: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

interface DebtPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

export function DebtPaymentDialog({ open, onOpenChange, customer }: DebtPaymentDialogProps) {
  const t = useTranslations('Sales.Customers');
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const recordPayment = useRecordDebtPayment();
  const currentDebt = Number(customer?.total_debt || 0);

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: currentDebt > 0 ? currentDebt : 0,
      method: 'CASH',
      reference: '',
    },
  });

  React.useEffect(() => {
    if (!open || !customer) return;
    const debt = Number(customer.total_debt || 0);
    form.reset({
      amount: debt > 0 ? debt : 0,
      method: 'CASH',
      reference: '',
    });
  }, [open, customer, form]);

  const onSubmit = async (values: PaymentFormValues) => {
    if (!customer) return;
    if (currentDebt > 0 && values.amount > currentDebt) {
      form.setError('amount', { message: t('payment.exceedsDebtWarning') });
      return;
    }

    await recordPayment.mutateAsync({
      customerId: customer.id,
      data: {
        amount: values.amount,
        method: values.method as DebtPaymentMethod,
        reference: values.reference?.trim() || undefined,
      },
    });
    toast.success(t('payment.success'));
    onOpenChange(false);
  };

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('payment.title')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('payment.description', { name: customer.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md bg-muted/40 border border-border/50 px-3 py-2 text-xs text-foreground">
          {t('payment.currentDebt', {
            amount: formatCurrencyAmount(currentDebt, baseCurrency),
          })}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('payment.amount', { currency: baseCurrency })}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      className="h-8 text-xs rounded-md border-border/60"
                      value={field.value}
                      onChange={(e) =>
                        field.onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('payment.method')}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="CASH" className="text-xs">
                        {t('payment.methods.CASH')}
                      </SelectItem>
                      <SelectItem value="MPESA" className="text-xs">
                        {t('payment.methods.MPESA')}
                      </SelectItem>
                      <SelectItem value="AIRTEL_MONEY" className="text-xs">
                        {t('payment.methods.AIRTEL_MONEY')}
                      </SelectItem>
                      <SelectItem value="ORANGE_MONEY" className="text-xs">
                        {t('payment.methods.ORANGE_MONEY')}
                      </SelectItem>
                      <SelectItem value="MOBILE_MONEY" className="text-xs">
                        {t('payment.methods.MOBILE_MONEY')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('payment.reference')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('payment.referencePlaceholder')}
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
                {t('payment.cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3 text-xs rounded-md"
                disabled={recordPayment.isPending}
              >
                {recordPayment.isPending ? t('payment.submitting') : t('payment.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
