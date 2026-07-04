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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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
    // We must update the tenant name via me endpoint, and other profile details via profile endpoint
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
    <Card className="border-0 p-4 md:p-8 lg:p-12 shadow-none">
      <CardHeader className="px-0">
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>
          {t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('name')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('namePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('email')}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={t('emailPlaceholder')} {...field} />
                    </FormControl>
                    <FormDescription>{t('emailDesc')}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('phone')}</FormLabel>
                    <FormControl>
                      <Input placeholder="+243 812 345 678" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('website')}</FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.business.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('address')}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="123 Boulevard du 30 Juin, Kinshasa" 
                      className="resize-none h-20" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="tax_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('taxId')}</FormLabel>
                    <FormControl>
                      <Input placeholder="Numéro d'Identification Fiscale" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="commerce_reg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('commerceReg')}</FormLabel>
                    <FormControl>
                      <Input placeholder="Registre de Commerce" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isSaving}>
              {isSaving ? t('saving') : t('save')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
