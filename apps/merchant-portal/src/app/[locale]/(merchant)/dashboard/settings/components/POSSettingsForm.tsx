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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="border-0 p-4 md:p-8 lg:p-12 shadow-none">
      <CardHeader className="px-0">
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>
          {t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
            
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="pos_auto_print_receipt"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">{t('autoPrint')}</FormLabel>
                      <FormDescription>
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
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">{t('manualDiscounts')}</FormLabel>
                      <FormDescription>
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
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">{t('requireCustomer')}</FormLabel>
                      <FormDescription>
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
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base text-destructive">{t('negative')}</FormLabel>
                      <FormDescription>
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

            <div className="space-y-6 pt-4 border-t">
              <FormField
                control={form.control}
                name="pos_receipt_header"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('header')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tax ID: 123456789" 
                        className="resize-none h-20" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      {t('headerDesc')}
                    </FormDescription>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pos_receipt_footer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('footer')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Thank you for shopping with us! No refunds after 7 days." 
                        className="resize-none h-20" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      {t('footerDesc')}
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isUpdatingSettings}>
              {isUpdatingSettings ? t('saving') : t('save')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
