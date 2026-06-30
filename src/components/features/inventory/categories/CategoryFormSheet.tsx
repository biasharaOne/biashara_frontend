'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslations } from 'next-intl';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Category, CategoryFormData } from '@/api/inventory/categories';
import { useCreateCategory, useUpdateCategory, useCategories } from '@/hooks/useCategories';

interface CategoryFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}

const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  parent: z.number().nullable().optional(),
  ordering: z.number().min(0).optional(),
  is_active: z.boolean().optional(),
});

type CategoryFormValues = z.infer<typeof formSchema>;

export function CategoryFormSheet({ open, onOpenChange, category }: CategoryFormSheetProps) {
  const t = useTranslations('Inventory.Categories');
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  
  // Fetch existing categories to populate the parent dropdown
  const { data: categories = [] } = useCategories();
  
  const isEditing = !!category;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      parent: null,
      ordering: 0,
      is_active: true,
    },
  });

  // Reset form when category changes
  React.useEffect(() => {
    if (category) {
      form.reset({
        name: category.name,
        description: category.description || '',
        parent: category.parent,
        ordering: category.ordering || 0,
        is_active: category.is_active,
      });
    } else {
      form.reset({
        name: '',
        description: '',
        parent: null,
        ordering: 0,
        is_active: true,
      });
    }
  }, [category, form, open]);

  const onSubmit = (values: CategoryFormValues) => {
    const payload: CategoryFormData = {
      name: values.name,
      description: values.description,
      parent: values.parent || null,
      ordering: values.ordering,
      is_active: values.is_active,
    };

    if (isEditing && category) {
      updateCategory.mutate(
        { id: category.id, data: payload },
        { onSuccess: () => onOpenChange(false) }
      );
    } else {
      createCategory.mutate(payload, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  const isSaving = createCategory.isPending || updateCategory.isPending;

  // Filter out the current category and its children from the parent options to prevent cyclical references
  const parentOptions = categories.filter((c) => c.id !== category?.id);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-[500px] flex flex-col h-full overflow-y-auto p-4">
        <SheetHeader className="mb-6">
          <SheetTitle>{isEditing ? t('editCategory') : t('addCategory')}</SheetTitle>
          <SheetDescription>
            {t('description')}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex-1 flex flex-col">
            <div className="space-y-6 flex-1">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.name')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('form.namePlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="parent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.parent')}</FormLabel>
                    <Select 
                      onValueChange={(val) => field.onChange(val === 'none' || !val ? null : parseInt(val, 10))} 
                      value={field.value != null ? field.value.toString() : 'none'}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={t('form.parentPlaceholder')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">-- {t('form.parentPlaceholder')} --</SelectItem>
                        {parentOptions.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id.toString()}>
                            {opt.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.description')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t('form.descriptionPlaceholder')} 
                        className="resize-none h-24" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="ordering"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.ordering')}</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={0} 
                        {...field} 
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        {t('form.isActive')}
                      </FormLabel>
                      <FormDescription>
                        {t('form.isActiveDesc')}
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

            <div className="pt-6 border-t border-border mt-auto">
              <Button type="submit" className="w-full" disabled={isSaving}>
                {isSaving ? t('form.saving') : t('form.save')}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
