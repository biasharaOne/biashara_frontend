import * as React from 'react';
import { useTranslations } from 'next-intl';
import { UseFormReturn, UseFieldArrayReturn } from 'react-hook-form';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { Product, EntityId } from '@/api/inventory/products';

interface ProductVariantsSectionProps {
  form: UseFormReturn<any>;
  variantFields: UseFieldArrayReturn<any, 'variants'>['fields'];
  appendVariant: UseFieldArrayReturn<any, 'variants'>['append'];
  removeVariant: UseFieldArrayReturn<any, 'variants'>['remove'];
  hasVariants: boolean;
  product?: Product | null;
  onDeleteVariant: (id: EntityId, productId: EntityId) => void;
}

export function ProductVariantsSection({
  form,
  variantFields,
  appendVariant,
  removeVariant,
  hasVariants,
  product,
  onDeleteVariant
}: ProductVariantsSectionProps) {
  const t = useTranslations('Inventory.Products');

  return (
    <div className="pt-6 border-t border-muted/30">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-semibold">{t('form.price')} &amp; {t('table.stock')}</h3>
          <p className="text-xs text-muted-foreground mt-1">{t('form.hasVariants')}</p>
        </div>
        <FormField
          control={form.control}
          name="has_variants"
          render={({ field }) => (
            <FormItem className="flex items-center space-x-2">
              <FormControl>
                <Switch 
                  checked={field.value} 
                  onCheckedChange={(val) => {
                    field.onChange(val);
                    if (val && variantFields.length === 0) {
                      // Auto-add first variant if toggled on and empty
                      appendVariant({ 
                        sku: '', 
                        price: Number(form.getValues('base_price') || 0), 
                        stock_quantity: Number(form.getValues('base_quantity') || 0), 
                        optionValue1: '', 
                        optionValue2: '', 
                        attributes: {} 
                      });
                    }
                  }} 
                />
              </FormControl>
              <FormLabel className="text-xs font-medium cursor-pointer">Multiple Options</FormLabel>
            </FormItem>
          )}
        />
      </div>

      {!hasVariants ? (
        /* Simple Mode */
        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="base_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">{t('form.price')}</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" className="h-11 shadow-none bg-transparent" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="base_sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">{t('form.sku')}</FormLabel>
                <FormControl>
                  <Input className="h-11 shadow-none bg-transparent placeholder:text-muted/50" placeholder="Auto-generated if empty" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="base_quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs">{t('form.quantity')}</FormLabel>
                <FormControl>
                  <Input type="number" className="h-11 shadow-none bg-transparent" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      ) : (
        /* Advanced Variants Mode */
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/10 rounded-xl border border-muted/50">
            <FormField
              control={form.control}
              name="optionName1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Option 1 Name</FormLabel>
                  <FormControl>
                    <Input className="h-9 shadow-none bg-background" placeholder="e.g. Size" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="optionName2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Option 2 Name (Optional)</FormLabel>
                  <FormControl>
                    <Input className="h-9 shadow-none bg-background" placeholder="e.g. Color" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-3">
            {variantFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-3 p-3 bg-card border rounded-xl hover:border-primary/30 transition-colors group">
                <div className="grid grid-cols-5 gap-3 flex-1">
                  <FormField
                    control={form.control}
                    name={`variants.${index}.optionValue1`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input className="h-9 shadow-none bg-transparent border-muted/50" placeholder="e.g. Small" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`variants.${index}.optionValue2`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input className="h-9 shadow-none bg-transparent border-muted/50" placeholder="e.g. Red" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`variants.${index}.price`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="number" step="0.01" className="h-9 shadow-none bg-transparent border-muted/50" placeholder="Price" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`variants.${index}.sku`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input className="h-9 shadow-none bg-transparent border-muted/50" placeholder="SKU" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`variants.${index}.stock_quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input type="number" className="h-9 shadow-none bg-transparent border-muted/50" placeholder="Qty" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  className="h-9 w-9 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                  onClick={() => {
                    const vId = form.getValues(`variants.${index}.id`);
                    if (vId && product?.id) {
                      onDeleteVariant(vId, product.id);
                    }
                    removeVariant(index);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full mt-4 border-dashed rounded-xl h-12 text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5"
            onClick={() => appendVariant({ sku: '', price: 0, stock_quantity: 0, optionValue1: '', optionValue2: '', attributes: {} })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Another Variant
          </Button>
        </div>
      )}
    </div>
  );
}
