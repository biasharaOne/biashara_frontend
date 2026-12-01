'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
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
import { stockService } from '@/api/inventory/stocks';

const adjustmentSchema = z.object({
  variant_id: z.string().min(1, 'Please select a product variant'),
  warehouse_id: z.string().min(1, 'Please select a storage facility'),
  direction: z.enum(['DEDUCTION', 'ADDITION']),
  reason: z.enum(['DAMAGE', 'LOSS', 'EXPIRED', 'CORRECTION', 'OTHER']),
  quantity: z.number().min(0.001, 'Quantity must be greater than 0'),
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

export function StockAdjustmentDialog({
  open,
  onOpenChange,
  defaultWarehouseId,
  defaultVariantId,
  onSuccess,
}: StockAdjustmentDialogProps) {
  const queryClient = useQueryClient();

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const { data: products = [] } = useProducts();

  const variantsList = React.useMemo(() => {
    return products.flatMap((product) =>
      (product.variants || []).map((variant) => ({
        id: String(variant.id),
        sku: variant.sku,
        productName: product.name,
        price: variant.price,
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
      direction: 'DEDUCTION',
      reason: 'DAMAGE',
      quantity: 1,
      reference: '',
    },
  });

  React.useEffect(() => {
    if (!open) return;
    const autoWarehouse =
      defaultWarehouseId || (activeWarehouses.length === 1 ? activeWarehouses[0].id : '');
    if (autoWarehouse) form.setValue('warehouse_id', autoWarehouse);
    if (defaultVariantId) form.setValue('variant_id', defaultVariantId);
  }, [open, defaultWarehouseId, defaultVariantId, activeWarehouses, form]);

  const mutation = useMutation({
    mutationFn: (values: AdjustmentFormValues) => {
      const signedQuantity =
        values.direction === 'DEDUCTION'
          ? -Math.abs(values.quantity)
          : Math.abs(values.quantity);

      return stockService.recordAdjustment({
        variant_id: values.variant_id,
        warehouse_id: values.warehouse_id,
        quantity: signedQuantity,
        reference: values.reference || undefined,
        metadata: {
          reason: values.reason,
          direction: values.direction,
          notes: values.reference,
        },
      });
    },
    onSuccess: () => {
      toast.success('Inventory adjustment recorded successfully');
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to record stock adjustment';
      toast.error(message);
    },
  });

  const onSubmit = (values: AdjustmentFormValues) => {
    mutation.mutate(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            Record Stock Adjustment
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Adjust physical on-hand inventory for breakage, shrinkage, expired goods, or count corrections.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-2">
            <FormField
              control={form.control}
              name="variant_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    Product Variant
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue placeholder="Select variant" />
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

            <FormField
              control={form.control}
              name="warehouse_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    Storage Facility
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                        <SelectValue placeholder="Select warehouse" />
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

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      Adjustment Type
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DEDUCTION" className="text-xs">
                          Deduction (Loss / Damage)
                        </SelectItem>
                        <SelectItem value="ADDITION" className="text-xs">
                          Addition (Audit Find)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-foreground">
                      Discrepancy Reason
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DAMAGE" className="text-xs">
                          Damaged Goods
                        </SelectItem>
                        <SelectItem value="LOSS" className="text-xs">
                          Lost or Stolen
                        </SelectItem>
                        <SelectItem value="EXPIRED" className="text-xs">
                          Expired Stock
                        </SelectItem>
                        <SelectItem value="CORRECTION" className="text-xs">
                          Count Discrepancy
                        </SelectItem>
                        <SelectItem value="OTHER" className="text-xs">
                          Other Reason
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
                  <FormLabel className="text-xs font-medium text-foreground">
                    Quantity to Adjust
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      min="0.001"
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
                    Explanation / Audit Note
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Broken in transit, weekly physical stock count"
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
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 px-3 text-xs rounded-md"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Recording...' : 'Commit Adjustment'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
