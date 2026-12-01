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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

import { Customer } from '@/api/sales/customers';
import { useCreateCustomer, useUpdateCustomer } from '@/hooks/useCustomers';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { getTenantBaseCurrency } from '@/lib/currency';

const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(4),
  email: z.string().optional(),
  address: z.string().optional(),
  credit_limit: z.number().min(0),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}

export function CustomerDialog({ open, onOpenChange, customer }: CustomerDialogProps) {
  const t = useTranslations('Sales.Customers');
  const { tenantDetails } = useTenantSettings();
  const baseCurrency = getTenantBaseCurrency(tenantDetails);

  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const isEditing = Boolean(customer);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      credit_limit: 0,
    },
  });

  React.useEffect(() => {
    if (!open) return;
    if (customer) {
      form.reset({
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        address: customer.address || '',
        credit_limit: Number(customer.credit_limit || 0),
      });
    } else {
      form.reset({
        name: '',
        phone: '',
        email: '',
        address: '',
        credit_limit: 0,
      });
    }
  }, [open, customer, form]);

  const onSubmit = async (values: CustomerFormValues) => {
    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email?.trim() || '',
      address: values.address?.trim() || '',
      credit_limit: values.credit_limit || 0,
    };

    if (customer) {
      await updateCustomer.mutateAsync({ id: customer.id, data: payload });
      toast.success(t('dialog.updatedSuccess'));
    } else {
      await createCustomer.mutateAsync(payload);
      toast.success(t('dialog.createdSuccess'));
    }
    onOpenChange(false);
  };

  const isSaving = createCustomer.isPending || updateCustomer.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {isEditing ? t('dialog.editTitle') : t('dialog.addTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('dialog.description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('dialog.name')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('dialog.namePlaceholder')}
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('dialog.phone')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('dialog.phonePlaceholder')}
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="credit_limit"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.creditLimit', { currency: baseCurrency })}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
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
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.email')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        className="h-8 text-xs rounded-md border-border/60"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('dialog.address')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('dialog.addressPlaceholder')}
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
                {t('dialog.cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3 text-xs rounded-md"
                disabled={isSaving}
              >
                {isSaving ? t('dialog.saving') : t('dialog.save')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
