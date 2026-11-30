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
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export function BusinessProfileForm() {
  const { tenantDetails, businessProfile, updateProfile, updateSettings, isUpdatingProfile, isUpdatingSettings } = useTenantSettings();
  const t = useTranslations('Settings.profile');

  const formSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters.'),
    email: z.string().email('Invalid email address.').or(z.literal('')),
    phone: z.string().optional(),
    website: z.string().url('Invalid URL.').or(z.literal('')).optional(),
    address: z.string().optional(),
    tax_id: z.string().optional(),
    commerce_reg: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: tenantDetails?.name || '',
      email: businessProfile?.email || '',
      phone: businessProfile?.phone || '',
      website: businessProfile?.website || '',
      address: businessProfile?.address || '',
      tax_id: businessProfile?.tax_id || '',
      commerce_reg: businessProfile?.commerce_reg || '',
    },
  });

  // Re-populate when data loads
  React.useEffect(() => {
    if (tenantDetails && businessProfile) {
      form.reset({
        name: tenantDetails.name,
        email: businessProfile.email,
        phone: businessProfile.phone,
        website: businessProfile.website,
        address: businessProfile.address,
        tax_id: businessProfile.tax_id,
        commerce_reg: businessProfile.commerce_reg,
      });
    }
  }, [tenantDetails, businessProfile, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (values.name !== tenantDetails?.name) {
      updateSettings({ name: values.name });
    }
    
    updateProfile({
      email: values.email,
      phone: values.phone,
      website: values.website,
      address: values.address,
      tax_id: values.tax_id,
      commerce_reg: values.commerce_reg,
    });
  };

  const isSaving = isUpdatingProfile || isUpdatingSettings;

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
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-1.5 sm:col-span-2">
                    <FormLabel className="text-xs font-medium">{t('name')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('namePlaceholder')} {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('email')}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={t('emailPlaceholder')} {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground/70">{t('emailDesc')}</FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('phone')}</FormLabel>
                    <FormControl>
                      <Input placeholder="+243 812 345 678" {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem className="space-y-1.5 sm:col-span-2">
                    <FormLabel className="text-xs font-medium">{t('website')}</FormLabel>
                    <FormControl>
                      <Input placeholder="https://www.business.com" {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="space-y-1.5 sm:col-span-2">
                    <FormLabel className="text-xs font-medium">{t('address')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="123 Boulevard du 30 Juin, Kinshasa" 
                        className="resize-none h-16 text-xs rounded-md border-border/60" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tax_id"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('taxId')}</FormLabel>
                    <FormControl>
                      <Input placeholder="Numéro d'Identification Fiscale" {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="commerce_reg"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-xs font-medium">{t('commerceReg')}</FormLabel>
                    <FormControl>
                      <Input placeholder="Registre de Commerce" {...field} className="h-8 text-xs rounded-md border-border/60" />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter className="px-4 py-3 sm:px-5 bg-muted/15 border-t border-border/40 flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">Public business info displayed on receipts and customer portals.</p>
            <Button type="submit" size="sm" disabled={isSaving} className="h-8 px-3 text-xs font-medium rounded-md">
              {isSaving ? t('saving') : t('save')}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
