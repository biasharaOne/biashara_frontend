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

const transferSchema = z
  .object({
    variant_id: z.string().min(1, 'Please select a product variant'),
    from_warehouse_id: z.string().min(1, 'Please select source location'),
    to_warehouse_id: z.string().min(1, 'Please select destination location'),
    quantity: z.number().min(0.001, 'Quantity must be greater than 0'),
    reference: z.string().optional(),
  })
  .refine((data) => data.from_warehouse_id !== data.to_warehouse_id, {
    message: 'Destination location must be different from source location',
    path: ['to_warehouse_id'],
  });

type TransferFormValues = z.infer<typeof transferSchema>;

interface StockTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultFromWarehouseId?: string;
  defaultVariantId?: string;
  onSuccess?: () => void;
}

export function StockTransferDialog({
  open,
  onOpenChange,
  defaultFromWarehouseId,
  defaultVariantId,
  onSuccess,
}: StockTransferDialogProps) {
  const queryClient = useQueryClient();

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: fetchWarehouses,
  });

  const { data: products = [] } = useProducts();

  // Flatten all variants across products for quick selection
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
      toast.success('Stock transferred successfully');
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to transfer stock';
      toast.error(message);
    },
  });

  const onSubmit = (values: TransferFormValues) => {
    transferMutation.mutate(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            Transfer Stock Between Locations
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Move inventory units immediately from one warehouse facility to another.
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
                        <SelectValue placeholder="Select variant to transfer" />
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
                      Source Location
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue placeholder="Select origin" />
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
                      Destination Location
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-8 text-xs rounded-md border-border/60">
                          <SelectValue placeholder="Select destination" />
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
                    Quantity to Transfer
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
                    Reference or Note
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Tr-2026-001, Restock store"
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
                disabled={transferMutation.isPending}
              >
                {transferMutation.isPending ? 'Transferring...' : 'Execute Transfer'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
