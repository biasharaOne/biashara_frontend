'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Warehouse,
  CreateWarehouseSchema,
  CreateWarehousePayload,
  createWarehouse,
  updateWarehouse,
} from '@/api/inventory/warehouses';

interface WarehouseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouse?: Warehouse | null;
  onSuccess?: () => void;
}

export function WarehouseDialog({
  open,
  onOpenChange,
  warehouse,
  onSuccess,
}: WarehouseDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(warehouse);

  const form = useForm<CreateWarehousePayload>({
    resolver: zodResolver(CreateWarehouseSchema),
    defaultValues: {
      name: '',
      code: '',
      address: '',
      is_active: true,
    },
  });

  React.useEffect(() => {
    if (warehouse) {
      form.reset({
        name: warehouse.name || '',
        code: warehouse.code || '',
        address: warehouse.address || '',
        is_active: warehouse.is_active ?? true,
      });
    } else {
      form.reset({
        name: '',
        code: '',
        address: '',
        is_active: true,
      });
    }
  }, [warehouse, form]);

  const mutation = useMutation({
    mutationFn: (data: CreateWarehousePayload) => {
      if (warehouse) {
        return updateWarehouse(warehouse.id, data);
      }
      return createWarehouse(data);
    },
    onSuccess: () => {
      toast.success(isEditing ? 'Location updated successfully' : 'Location created successfully');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      onOpenChange(false);
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Failed to save location';
      toast.error(message);
    },
  });

  const onSubmit = (data: CreateWarehousePayload) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold text-foreground">
            {isEditing ? 'Edit Location' : 'Add New Location'}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? 'Update the physical storage location details.'
              : 'Add a new warehouse, depot, or physical store location.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5 pt-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">Location Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Central Depot, Store Branch"
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">Location Code</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Wh-01, Store-02"
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-foreground">Physical Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. 124 Boulevard de la Paix"
                      className="h-8 text-xs rounded-md border-border/60"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-md border border-border/60 p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="text-xs font-medium text-foreground">Active Status</FormLabel>
                    <DialogDescription className="text-[11px] text-muted-foreground">
                      Enable to allow stock movements and assignments to this location.
                    </DialogDescription>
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
                {mutation.isPending
                  ? 'Saving...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Create Location'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
