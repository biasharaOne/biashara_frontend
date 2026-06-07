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
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function FinancialSettingsForm() {
  const { tenantDetails, updateSettings, isUpdatingSettings } = useTenantSettings();
  const t = useTranslations('Settings.financials');

  const formSchema = z.object({
    base_currency: z.string().min(3),
    current_exchange_rate: z.string().or(z.number()),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      base_currency: tenantDetails?.base_currency || 'USD',
      current_exchange_rate: tenantDetails?.current_exchange_rate || '2500',
    },
  });

  React.useEffect(() => {
    if (tenantDetails) {
      form.reset({
        base_currency: tenantDetails.base_currency,
        current_exchange_rate: tenantDetails.current_exchange_rate,
      });
    }
  }, [tenantDetails, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    updateSettings({
      base_currency: values.base_currency,
      current_exchange_rate: values.current_exchange_rate.toString(),
    });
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
            
            <FormField
              control={form.control}
              name="base_currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('currency')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('currencyPlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="CDF">CDF - Congolese Franc</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t('currencyDesc')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="current_exchange_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('rate')}</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormDescription>
                    {t('rateDesc')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isUpdatingSettings}>
              {isUpdatingSettings ? t('saving') : t('save')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
