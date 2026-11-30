'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { useTranslations } from 'next-intl';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

export function POSSettingsForm() {
  const { tenantDetails, updateSettings, isUpdatingSettings } = useTenantSettings();
  const t = useTranslations('Settings.pos');

  const formSchema = z.object({
    pos_auto_print_receipt: z.boolean(),
    pos_allow_negative_inventory: z.boolean(),
    pos_allow_manual_discounts: z.boolean(),
    pos_require_customer: z.boolean(),
    pos_receipt_header: z.string().optional(),
    pos_receipt_footer: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pos_auto_print_receipt: tenantDetails?.settings?.pos_auto_print_receipt || false,
      pos_allow_negative_inventory: tenantDetails?.settings?.pos_allow_negative_inventory || false,
      pos_allow_manual_discounts: tenantDetails?.settings?.pos_allow_manual_discounts ?? true,
      pos_require_customer: tenantDetails?.settings?.pos_require_customer || false,
      pos_receipt_header: tenantDetails?.settings?.pos_receipt_header || '',
      pos_receipt_footer: tenantDetails?.settings?.pos_receipt_footer || '',
    },
  });

  React.useEffect(() => {
    if (tenantDetails?.settings) {
      form.reset({
        pos_auto_print_receipt: tenantDetails.settings.pos_auto_print_receipt || false,
        pos_allow_negative_inventory: tenantDetails.settings.pos_allow_negative_inventory || false,
        pos_allow_manual_discounts: tenantDetails.settings.pos_allow_manual_discounts ?? true,
        pos_require_customer: tenantDetails.settings.pos_require_customer || false,
        pos_receipt_header: tenantDetails.settings.pos_receipt_header || '',
        pos_receipt_footer: tenantDetails.settings.pos_receipt_footer || '',
      });
    }
  }, [tenantDetails, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const newSettings = {
      ...tenantDetails?.settings,
      ...values,
    };
    updateSettings({ settings: newSettings });
  };

  return (
    <Card className="rounded-lg border border-border/60 bg-card overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-border/40">
        <CardTitle className="text-sm font-semibold">{t('title')}</CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-0.5">
          {t('description')}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="p-4 sm:p-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
              <FormField
                control={form.control}
                name="pos_auto_print_receipt"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                    <div className="space-y-0.5 pr-2">
                      <FormLabel className="text-xs font-medium cursor-pointer">{t('autoPrint')}</FormLabel>
                      <FormDescription className="text-[11px] text-muted-foreground/70">
                        {t('autoPrintDesc')}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pos_allow_manual_discounts"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                    <div className="space-y-0.5 pr-2">
                      <FormLabel className="text-xs font-medium cursor-pointer">{t('manualDiscounts')}</FormLabel>
                      <FormDescription className="text-[11px] text-muted-foreground/70">
                        {t('manualDiscountsDesc')}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pos_require_customer"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                    <div className="space-y-0.5 pr-2">
                      <FormLabel className="text-xs font-medium cursor-pointer">{t('requireCustomer')}</FormLabel>
                      <FormDescription className="text-[11px] text-muted-foreground/70">
                        {t('requireCustomerDesc')}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pos_allow_negative_inventory"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                    <div className="space-y-0.5 pr-2">
                      <FormLabel className="text-xs font-medium text-destructive cursor-pointer">{t('negative')}</FormLabel>
                      <FormDescription className="text-[11px] text-muted-foreground/70">
                        {t('negativeDesc')}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-4 border-t border-border/40">
              <FormField
                control={form.control}
                name="pos_receipt_header"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('header')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tax ID: 123456789" 
                        className="resize-none h-16 text-xs rounded-md border-border/60" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('headerDesc')}
                    </FormDescription>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pos_receipt_footer"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('footer')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Thank you for shopping with us!" 
                        className="resize-none h-16 text-xs rounded-md border-border/60" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground/70">
                      {t('footerDesc')}
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40 flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">Changes take effect immediately on all cashier terminals.</p>
            <Button type="submit" size="sm" disabled={isUpdatingSettings} className="h-8 px-3 text-xs font-medium rounded-md">
              {isUpdatingSettings ? t('saving') : t('save')}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
