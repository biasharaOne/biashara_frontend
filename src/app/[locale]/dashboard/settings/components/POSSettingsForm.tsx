'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTenantSettings } from '@/hooks/useTenantSettings';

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

const formSchema = z.object({
  pos_auto_print_receipt: z.boolean().default(false),
  pos_allow_negative_inventory: z.boolean().default(false),
  pos_receipt_footer: z.string().optional(),
});

export function POSSettingsForm() {
  const { tenantDetails, updateSettings, isUpdatingSettings } = useTenantSettings();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pos_auto_print_receipt: tenantDetails?.settings?.pos_auto_print_receipt || false,
      pos_allow_negative_inventory: tenantDetails?.settings?.pos_allow_negative_inventory || false,
      pos_receipt_footer: tenantDetails?.settings?.pos_receipt_footer || '',
    },
  });

  React.useEffect(() => {
    if (tenantDetails?.settings) {
      form.reset({
        pos_auto_print_receipt: tenantDetails.settings.pos_auto_print_receipt || false,
        pos_allow_negative_inventory: tenantDetails.settings.pos_allow_negative_inventory || false,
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
    <Card className="border-0 shadow-none">
      <CardHeader className="px-0">
        <CardTitle>Point of Sale (POS)</CardTitle>
        <CardDescription>
          Customize the behavior of your store's POS system.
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
                      <FormLabel className="text-base">Auto-Print Receipts</FormLabel>
                      <FormDescription>
                        Automatically send the receipt to the printer after a successful transaction.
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
                      <FormLabel className="text-base text-destructive">Allow Negative Inventory</FormLabel>
                      <FormDescription>
                        Warning: Allows the POS to sell items even if stock falls below zero.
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

            <FormField
              control={form.control}
              name="pos_receipt_footer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Receipt Footer Text</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Thank you for shopping with us! No refunds after 7 days." 
                      className="resize-none h-20" 
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    This text will appear at the bottom of all printed receipts.
                  </FormDescription>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isUpdatingSettings}>
              {isUpdatingSettings ? 'Saving...' : 'Save POS Settings'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
