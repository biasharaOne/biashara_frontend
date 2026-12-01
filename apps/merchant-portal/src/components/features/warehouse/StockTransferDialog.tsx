'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { fetchWarehouses } from '@/api/inventory/warehouses';
import { useProducts } from '@/hooks/useProducts';
import { useStocks } from '@/hooks/useStocks';
import { stockService } from '@/api/inventory/stocks';

const transferSchema = z.object({
  variant_id: z.string().min(1),
  from_warehouse_id: z.string().min(1),
  to_warehouse_id: z.string().min(1),
  quantity: z.number().min(0.001),
  reference: z.string().optional(),
});

type TransferFormValues = z.infer<typeof transferSchema>;

interface StockTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultFromWarehouseId?: string;
  defaultVariantId?: string;
  onSuccess?: () => void;
}

function extractTransferError(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data.message === 'string' && data.message) return data.message;
  if (typeof data.detail === 'string' && data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return String(data.non_field_errors[0]);
  }
  for (const val of Object.values(data)) {
    if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'string') {
      return val[0];
    }
    if (typeof val === 'string' && val) return val;
  }
  return fallback;
}

export function StockTransferDialog({
  open,
  onOpenChange,
  defaultFromWarehouseId,
  defaultVariantId,
  onSuccess,
}: StockTransferDialogProps) {
  const t = useTranslations('Inventory.Transfers');
  const queryClient = useQueryClient();

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const { data: products = [] } = useProducts();
  const { data: stocks = [] } = useStocks();

  const variantsList = React.useMemo(() => {
    return products.flatMap((product) =>
      (product.variants || []).map((variant) => ({
        id: String(variant.id),
        sku: variant.barcode || variant.sku,
        productName: product.name,
        unit: variant.unit_of_measure || (variant.attributes?.unit as string) || 'Pcs',
      }))
    );
  }, [products]);

  const activeWarehouses = React.useMemo(
    () => warehouses.filter((w) => w.is_active),
    [warehouses]
  );

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      variant_id: defaultVariantId || '',
      from_warehouse_id: defaultFromWarehouseId || '',
      to_warehouse_id: '',
      quantity: 1,
      reference: '',
    },
  });

  const selectedVariantId = form.watch('variant_id');
  const selectedFromWarehouseId = form.watch('from_warehouse_id');

  const selectedVariant = React.useMemo(
    () => variantsList.find((v) => v.id === selectedVariantId),
    [variantsList, selectedVariantId]
  );

  const availableAtSource = React.useMemo(() => {
    if (!selectedVariantId || !selectedFromWarehouseId) return null;
    const match = stocks.find(
      (s) =>
        String(s.variant_details?.id || s.variant) === selectedVariantId &&
        s.warehouse === selectedFromWarehouseId
    );
    return match ? Number(match.quantity || 0) : 0;
  }, [stocks, selectedVariantId, selectedFromWarehouseId]);

  React.useEffect(() => {
    if (!open) return;
    if (defaultFromWarehouseId) {
      form.setValue('from_warehouse_id', defaultFromWarehouseId);
    }
    if (defaultVariantId) {
      form.setValue('variant_id', defaultVariantId);
    }
  }, [open, defaultFromWarehouseId, defaultVariantId, form]);

  const transferMutation = useMutation({
    mutationFn: (values: TransferFormValues) =>
      stockService.transferStock({
        variant_id: values.variant_id,
        from_warehouse_id: values.from_warehouse_id,
        to_warehouse_id: values.to_warehouse_id,
        quantity: values.quantity,
        reference: values.reference || undefined,
      }),
    onSuccess: () => {
      toast.success(t('dialog.success'));
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(extractTransferError(error, t('dialog.errorFallback')));
    },
  });

  const onSubmit = (values: TransferFormValues) => {
    if (values.from_warehouse_id === values.to_warehouse_id) {
      form.setError('to_warehouse_id', { message: t('dialog.sameLocationError') });
      return;
    }
    if (availableAtSource !== null && values.quantity > availableAtSource) {
      form.setError('quantity', {
        message: t('dialog.insufficientStockError', {
          qty: availableAtSource,
          unit: selectedVariant?.unit || 'Pcs',
        }),
      });
      return;
    }
    transferMutation.mutate(values);
  };

  const unitLabel = selectedVariant?.unit || 'Pcs';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('dialog.title')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('dialog.description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-2">
            <FormField
              control={form.control}
              name="variant_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.product')}
                    </FormLabel>
                    {availableAtSource !== null && (
                      <span className="text-[11px] font-medium text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">
                        {t('dialog.availableStock', { qty: availableAtSource, unit: unitLabel })}
                      </span>
                    )}
                  </div>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue placeholder={t('dialog.selectProduct')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {variantsList.map((variant) => (
                        <SelectItem
                          key={variant.id}
                          value={variant.id}
                          className="text-xs"
                        >
                          {variant.productName} ({variant.sku})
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
                name="from_warehouse_id"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.sourceLocation')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue placeholder={t('dialog.selectSource')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeWarehouses.map((wh) => (
                          <SelectItem key={wh.id} value={wh.id} className="text-xs">
                            {wh.name} {wh.code ? `(${wh.code})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="to_warehouse_id"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.destinationLocation')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue placeholder={t('dialog.selectDestination')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeWarehouses.map((wh) => (
                          <SelectItem key={wh.id} value={wh.id} className="text-xs">
                            {wh.name} {wh.code ? `(${wh.code})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('dialog.quantity')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      min="0.001"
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
              name="reference"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    {t('dialog.reference')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('dialog.referencePlaceholder')}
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
                disabled={transferMutation.isPending}
              >
                {transferMutation.isPending ? t('dialog.submitting') : t('dialog.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
