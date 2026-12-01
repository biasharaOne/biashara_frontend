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

const adjustmentSchema = z.object({
  variant_id: z.string().min(1),
  warehouse_id: z.string().min(1),
  entry_mode: z.enum(['CHANGE', 'COUNT']),
  direction: z.enum(['DEDUCTION', 'ADDITION']),
  reason: z.enum(['DAMAGE', 'LOSS', 'EXPIRED', 'CORRECTION', 'OTHER']),
  quantity: z.number().min(0),
  reference: z.string().optional(),
});

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>;

interface StockAdjustmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultWarehouseId?: string;
  defaultVariantId?: string;
  onSuccess?: () => void;
}

function extractAdjustmentError(error: any, fallback: string): string {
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

export function StockAdjustmentDialog({
  open,
  onOpenChange,
  defaultWarehouseId,
  defaultVariantId,
  onSuccess,
}: StockAdjustmentDialogProps) {
  const t = useTranslations('Inventory.Adjustments');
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

  const form = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      variant_id: defaultVariantId || '',
      warehouse_id: defaultWarehouseId || '',
      entry_mode: 'CHANGE',
      direction: 'DEDUCTION',
      reason: 'DAMAGE',
      quantity: 1,
      reference: '',
    },
  });

  const selectedVariantId = form.watch('variant_id');
  const selectedWarehouseId = form.watch('warehouse_id');
  const entryMode = form.watch('entry_mode');
  const inputQty = form.watch('quantity');

  const selectedVariant = React.useMemo(
    () => variantsList.find((v) => v.id === selectedVariantId),
    [variantsList, selectedVariantId]
  );

  const currentOnHand = React.useMemo(() => {
    if (!selectedVariantId || !selectedWarehouseId) return null;
    const match = stocks.find(
      (s) =>
        String(s.variant_details?.id || s.variant) === selectedVariantId &&
        s.warehouse === selectedWarehouseId
    );
    return match ? Number(match.quantity || 0) : 0;
  }, [stocks, selectedVariantId, selectedWarehouseId]);

  React.useEffect(() => {
    if (!open) return;
    const autoWarehouse =
      defaultWarehouseId || (activeWarehouses.length === 1 ? activeWarehouses[0].id : '');
    if (autoWarehouse) form.setValue('warehouse_id', autoWarehouse);
    if (defaultVariantId) form.setValue('variant_id', defaultVariantId);
  }, [open, defaultWarehouseId, defaultVariantId, activeWarehouses, form]);

  const handleEntryModeChange = (mode: 'CHANGE' | 'COUNT') => {
    form.setValue('entry_mode', mode);
    if (mode === 'COUNT') {
      form.setValue('reason', 'CORRECTION');
      if (currentOnHand !== null) {
        form.setValue('quantity', currentOnHand);
      }
    } else {
      form.setValue('quantity', 1);
    }
  };

  const countDelta =
    entryMode === 'COUNT' && currentOnHand !== null
      ? Number((Number(inputQty || 0) - currentOnHand).toFixed(3))
      : null;

  const mutation = useMutation({
    mutationFn: (values: AdjustmentFormValues) => {
      let signedQuantity: number;
      let direction = values.direction;

      if (values.entry_mode === 'COUNT') {
        const baseline = currentOnHand ?? 0;
        signedQuantity = Number((values.quantity - baseline).toFixed(3));
        direction = signedQuantity < 0 ? 'DEDUCTION' : 'ADDITION';
      } else {
        signedQuantity =
          values.direction === 'DEDUCTION'
            ? -Math.abs(values.quantity)
            : Math.abs(values.quantity);
      }

      return stockService.recordAdjustment({
        variant_id: values.variant_id,
        warehouse_id: values.warehouse_id,
        quantity: signedQuantity,
        reference: values.reference || undefined,
        metadata: {
          reason: values.reason,
          direction,
          entry_mode: values.entry_mode,
          notes: values.reference,
        },
      });
    },
    onSuccess: () => {
      toast.success(t('dialog.success'));
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast.error(extractAdjustmentError(error, t('dialog.errorFallback')));
    },
  });

  const onSubmit = (values: AdjustmentFormValues) => {
    if (!values.variant_id) {
      form.setError('variant_id', { message: t('dialog.selectProductError') });
      return;
    }
    if (!values.warehouse_id) {
      form.setError('warehouse_id', { message: t('dialog.selectLocationError') });
      return;
    }
    if (values.entry_mode === 'CHANGE' && values.quantity <= 0) {
      form.setError('quantity', { message: t('dialog.quantityError') });
      return;
    }
    if (values.entry_mode === 'COUNT' && currentOnHand !== null && values.quantity === currentOnHand) {
      toast.info(t('dialog.noChangeWarning'));
      return;
    }
    mutation.mutate(values);
  };

  const unitLabel = selectedVariant?.unit || 'Pcs';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {t('dialog.title')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('dialog.description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-1">
            <FormField
              control={form.control}
              name="variant_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.productVariant')}
                    </FormLabel>
                    {currentOnHand !== null && (
                      <span className="text-[11px] font-medium text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">
                        {t('dialog.currentOnHand', { qty: currentOnHand, unit: unitLabel })}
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
                        <SelectItem key={variant.id} value={variant.id} className="text-xs">
                          {variant.productName} ({variant.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            {activeWarehouses.length > 1 && (
              <FormField
                control={form.control}
                name="warehouse_id"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.location')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue placeholder={t('dialog.selectLocation')} />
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
            )}

            {/* Entry Mode Toggle */}
            <div className="space-y-1">
              <span className="text-xs font-medium text-foreground block">
                {t('dialog.entryMode')}
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-muted/40 border border-border/50">
                <button
                  type="button"
                  onClick={() => handleEntryModeChange('CHANGE')}
                  className={`h-7 rounded text-xs font-medium transition-colors ${
                    entryMode === 'CHANGE'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t('dialog.modeChange')}
                </button>
                <button
                  type="button"
                  onClick={() => handleEntryModeChange('COUNT')}
                  className={`h-7 rounded text-xs font-medium transition-colors ${
                    entryMode === 'COUNT'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t('dialog.modeCount')}
                </button>
              </div>
            </div>

            <div className={entryMode === 'CHANGE' ? 'grid grid-cols-2 gap-3' : ''}>
              {entryMode === 'CHANGE' && (
                <FormField
                  control={form.control}
                  name="direction"
                  render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-medium text-foreground">
                        {t('dialog.direction')}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="DEDUCTION" className="text-xs">
                            {t('dialog.deduction')}
                          </SelectItem>
                          <SelectItem value="ADDITION" className="text-xs">
                            {t('dialog.addition')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {t('dialog.reason')}
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DAMAGE" className="text-xs">
                          {t('reasons.DAMAGE')}
                        </SelectItem>
                        <SelectItem value="LOSS" className="text-xs">
                          {t('reasons.LOSS')}
                        </SelectItem>
                        <SelectItem value="EXPIRED" className="text-xs">
                          {t('reasons.EXPIRED')}
                        </SelectItem>
                        <SelectItem value="CORRECTION" className="text-xs">
                          {t('reasons.CORRECTION')}
                        </SelectItem>
                        <SelectItem value="OTHER" className="text-xs">
                          {t('reasons.OTHER')}
                        </SelectItem>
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
                  <div className="flex items-center justify-between gap-2">
                    <FormLabel className="text-xs font-medium text-foreground">
                      {entryMode === 'COUNT' ? t('dialog.countedQuantity') : t('dialog.quantity')}
                    </FormLabel>
                    {countDelta !== null && (
                      <span
                        className={`text-[11px] font-medium ${
                          countDelta < 0
                            ? 'text-destructive'
                            : countDelta > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-muted-foreground'
                        }`}
                      >
                        {t('dialog.deltaPreview', {
                          delta: countDelta > 0 ? `+${countDelta}` : String(countDelta),
                          unit: unitLabel,
                        })}
                      </span>
                    )}
                  </div>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      min={entryMode === 'COUNT' ? '0' : '0.001'}
                      placeholder="e.g. 5"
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
                    {t('dialog.note')}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('dialog.notePlaceholder')}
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
                disabled={mutation.isPending}
              >
                {mutation.isPending ? t('dialog.submitting') : t('dialog.submit')}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
