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

import api from '@/api/axios';
import { Sale } from '@/api/sales/sales';
import { useSales } from '@/hooks/useSales';
import { useGenerateInvoice } from '@/hooks/useInvoices';
import { formatCurrencyAmount } from '@/lib/currency';
import { Check, Search } from 'lucide-react';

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

  const [saleQuery, setSaleQuery] = React.useState('');
  const [saleDate, setSaleDate] = React.useState('');
  const [remoteSales, setRemoteSales] = React.useState<Sale[] | null>(null);

  React.useEffect(() => {
    const q = saleQuery.trim();
    if (!q) {
      setRemoteSales(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get<Sale[] | { results: Sale[] }>(
          `sales/?search=${encodeURIComponent(q)}`,
        );
        const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
        setRemoteSales(list);
      } catch {
        setRemoteSales(null);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [saleQuery]);

  const validSales = React.useMemo(() => {
    const base = (remoteSales ?? sales).filter((s) => s.status !== 'CANCELLED');
    const q = saleQuery.trim().toLowerCase();
    return base
      .filter((s) => {
        if (saleDate && !s.created_at?.startsWith(saleDate)) return false;
        if (!q) return true;
        return (
          s.id.toLowerCase().includes(q) ||
          (s.reference && s.reference.toLowerCase().includes(q)) ||
          (s.customer_name && s.customer_name.toLowerCase().includes(q))
        );
      })
      .slice(0, 12);
  }, [remoteSales, sales, saleQuery, saleDate]);

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      sale_id: '',
      language: 'fr',
      document_type: 'PDF',
    },
  });

  const isUuidInput = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    saleQuery.trim(),
  );

  const onSubmit = async (values: GenerateFormValues) => {
    await generateInvoice.mutateAsync({
      source_model: 'sale',
      source_object_id: values.sale_id,
      language: values.language,
      document_type: values.document_type,
    });
    toast.success(t('generateDialog.success'));
    form.reset();
    setSaleQuery('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] rounded-lg">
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
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('generateDialog.sale')}
                  </FormLabel>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={saleQuery}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSaleQuery(val);
                          if (
                            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                              val.trim(),
                            )
                          ) {
                            field.onChange(val.trim());
                          }
                        }}
                        placeholder="Transaction ID, ref, or customer..."
                        className="h-8 pl-8 text-xs font-mono"
                      />
                    </div>
                    <Input
                      type="date"
                      value={saleDate}
                      onChange={(e) => setSaleDate(e.target.value)}
                      className="h-8 w-[135px] text-xs"
                      aria-label="Filter by date"
                    />
                  </div>
                  <div className="max-h-40 divide-y overflow-y-auto rounded-md border border-border/60 bg-background">
                    {validSales.length === 0 ? (
                      <div className="p-2.5 text-center text-[11px] text-muted-foreground">
                        {isUuidInput
                          ? `Using Transaction ID: ${saleQuery.trim()}`
                          : t('generateDialog.selectSale')}
                      </div>
                    ) : (
                      validSales.map((s) => {
                        const selected = field.value === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => field.onChange(s.id)}
                            className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors ${
                              selected
                                ? 'bg-primary/10 text-foreground font-medium'
                                : 'hover:bg-muted/50 text-foreground'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-mono text-[11px]">
                                {s.reference || s.id.slice(0, 8)}
                                <span className="ml-1.5 font-sans text-muted-foreground">
                                  · {s.customer_name || 'Walk-in'}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="tabular-nums text-[11px]">
                                {formatCurrencyAmount(s.total_amount, s.currency || 'CDF')}
                              </span>
                              {selected ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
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
