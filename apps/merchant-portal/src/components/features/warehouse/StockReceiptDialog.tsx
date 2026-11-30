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

const receiptSchema = z.object({
  variant_id: z.string().min(1, 'Please select a product variant'),
  warehouse_id: z.string().min(1, 'Please select receiving location'),
  quantity: z.number().min(0.001, 'Quantity must be greater than 0'),
  reference: z.string().optional(),
});

type ReceiptFormValues = z.infer<typeof receiptSchema>;

interface StockReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultWarehouseId?: string;
  onSuccess?: () => void;
}

export function StockReceiptDialog({
  open,
  onOpenChange,
  defaultWarehouseId,
  onSuccess,
}: StockReceiptDialogProps) {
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

  const form = useForm<ReceiptFormValues>({
    resolver: zodResolver(receiptSchema),
    defaultValues: {
      variant_id: '',
      warehouse_id: defaultWarehouseId || '',
      quantity: 1,
      reference: '',
    },
  });

  React.useEffect(() => {
    if (defaultWarehouseId) {
      form.setValue('warehouse_id', defaultWarehouseId);
    }
  }, [defaultWarehouseId, form]);

  const receiptMutation = useMutation({
    mutationFn: (values: ReceiptFormValues) =>
      stockService.adjustStock({
        variant_id: values.variant_id,
        warehouse_id: values.warehouse_id,
        quantity: values.quantity,
        reference: values.reference || undefined,
      }),
    onSuccess: () => {
      toast.success('Inbound stock received successfully');
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to receive stock';
      toast.error(message);
    },
  });

  const onSubmit = (values: ReceiptFormValues) => {
    receiptMutation.mutate(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            Receive Inbound Goods
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Record incoming shipments and goods receipts from suppliers into a warehouse.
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
                        <SelectValue placeholder="Select product variant" />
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

            <FormField
              control={form.control}
              name="warehouse_id"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    Receiving Location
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

            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">
                    Quantity Received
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
                    Purchase Order / Reference
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Po-1042, Supplier delivery"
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
                disabled={receiptMutation.isPending}
              >
                {receiptMutation.isPending ? 'Recording...' : 'Record Receipt'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
