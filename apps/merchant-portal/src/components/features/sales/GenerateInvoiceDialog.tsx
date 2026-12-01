'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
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

import { useSales } from '@/hooks/useSales';
import { useGenerateInvoice } from '@/hooks/useInvoices';
import { formatCurrencyAmount } from '@/lib/currency';

const generateSchema = z.object({
  sale_id: z.string().min(1),
  language: z.enum(['en', 'fr', 'sw', 'ln']),
  document_type: z.enum(['PDF', 'EXCEL']),
});

type GenerateFormValues = z.infer<typeof generateSchema>;

interface GenerateInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GenerateInvoiceDialog({ open, onOpenChange }: GenerateInvoiceDialogProps) {
  const t = useTranslations('Sales.Invoices');
  const { data: sales = [] } = useSales();
  const generateInvoice = useGenerateInvoice();

  const validSales = React.useMemo(
    () => sales.filter((s) => s.status !== 'CANCELLED'),
    [sales]
  );

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      sale_id: '',
      language: 'fr',
      document_type: 'PDF',
    },
  });

  const onSubmit = async (values: GenerateFormValues) => {
    await generateInvoice.mutateAsync({
      source_model: 'sale',
      source_object_id: values.sale_id,
      language: values.language,
      document_type: values.document_type,
    });
    toast.success(t('generateDialog.success'));
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('generateDialog.title')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('generateDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
            <FormField
              control={form.control}
              name="sale_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('generateDialog.sale')}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue placeholder={t('generateDialog.selectSale')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {validSales.map((s) => (
                        <SelectItem key={s.id} value={s.id} className="text-xs">
                          {(s.reference || `#${s.id.slice(0, 8)}`) +
                            ` • ${s.customer_name || 'Walk-in'} • ${formatCurrencyAmount(
                              s.total_amount,
                              s.currency || 'CDF'
                            )}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('generateDialog.language')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="fr" className="text-xs">Français (FR)</SelectItem>
                        <SelectItem value="en" className="text-xs">English (EN)</SelectItem>
                        <SelectItem value="sw" className="text-xs">Kiswahili (SW)</SelectItem>
                        <SelectItem value="ln" className="text-xs">Lingala (LN)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="document_type"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('generateDialog.format')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PDF" className="text-xs">PDF</SelectItem>
                        <SelectItem value="EXCEL" className="text-xs">Excel (.xlsx)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs rounded-md border-border/60"
                onClick={() => onOpenChange(false)}
              >
                {t('generateDialog.cancel')}
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3 text-xs rounded-md"
                disabled={generateInvoice.isPending}
              >
                {generateInvoice.isPending
                  ? t('generateDialog.submitting')
                  : t('generateDialog.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
