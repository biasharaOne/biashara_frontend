import * as React from 'react';
import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Category } from '@/api/inventory/categories';

interface ProductDetailsSectionProps {
  form: UseFormReturn<any>;
  categories: Category[];
}

export function ProductDetailsSection({ form, categories }: ProductDetailsSectionProps) {
  const t = useTranslations('Inventory.Products');

  return (
    <div className="space-y-6">
      {/* Essential Information */}
      <div className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input 
                  placeholder={t('form.namePlaceholder')} 
                  className="text-lg font-medium border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea 
                  placeholder={t('form.descriptionPlaceholder')} 
                  className="resize-none border-0 bg-muted/30 focus-visible:ring-1 focus-visible:ring-muted shadow-none rounded-xl p-4 min-h-[100px]" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Categorization & Status */}
      <div className="grid grid-cols-2 gap-6">
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">{t('form.category')}</FormLabel>
              <Select 
                onValueChange={(val) => {
                  if (val === 'none') {
                    field.onChange(null);
                  } else if (val) {
                    field.onChange(val);
                  }
                }} 
                value={field.value ? String(field.value) : 'none'}
              >
                <FormControl>
                  <SelectTrigger className="border-muted/50 bg-transparent shadow-none h-11">
                    <SelectValue placeholder={t('form.categoryPlaceholder')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="none">-- {t('form.categoryPlaceholder')} --</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={String(cat.id)} value={String(cat.id)}>
                      {cat.name}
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
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex flex-col justify-center pt-6">
              <div className="flex items-center space-x-3">
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <FormLabel className="text-sm font-medium m-0 cursor-pointer">{t('form.isActive')}</FormLabel>
              </div>
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
