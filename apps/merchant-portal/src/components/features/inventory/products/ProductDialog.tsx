'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Sparkles, ScanBarcode, ChevronDown, ChevronUp, Package, AlertCircle } from 'lucide-react';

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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Product, ProductFormData, VariantFormData } from '@/api/inventory/products';
import {
  useCreateProduct,
  useUpdateProduct,
  useUploadProductImage,
} from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useTenantSettings } from '@/hooks/useTenantSettings';
import { generateBarcode } from '@/lib/barcode';
import { ProductImageUpload } from './ProductImageUpload';

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

const STANDARD_UNITS = ['Pcs', 'Kg', 'L', 'Box', 'Bottle', 'Pack', 'Sachet', 'M'];

const productFormSchema = z.object({
  barcode: z.string().min(1, 'Barcode or SKU is required'),
  name: z.string().min(2, 'Product Name must be at least 2 characters'),
  price: z.coerce.number().min(0, 'Selling Price must be 0 or greater'),
  price_currency: z.string().min(2).default('CDF'),
  stock_quantity: z.coerce.number().min(0, 'Stock must be 0 or greater').default(0),
  unit_of_measure: z.string().default('Pcs'),
  category: z.union([z.string(), z.number()]).nullable().optional(),
  is_active: z.boolean().default(true),

  // Advanced / Optional
  cost_price: z.coerce.number().min(0).optional(),
  cost_price_currency: z.string().min(2).default('CDF'),
  description: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function ProductDialog({ open, onOpenChange, product }: ProductDialogProps) {
  const t = useTranslations('Inventory.Products');
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const uploadProductImage = useUploadProductImage();
  const { data: categories = [] } = useCategories();
  const { tenantDetails } = useTenantSettings();

  // Currencies: base currency defaults gracefully to CDF
  const baseCurrency = tenantDetails?.base_currency || 'CDF';
  const exchangeRates = tenantDetails?.settings?.exchange_rates || {};
  const exchangeRateCurrencies = Object.keys(exchangeRates);
  const availableCurrencies = Array.from(
    new Set([baseCurrency, ...exchangeRateCurrencies, 'CDF', 'USD'])
  ).filter(Boolean);

  /**
   * Validates whether an active exchange rate exists for a selected currency
   */
  const hasExchangeRate = React.useCallback(
    (curr?: string | null) => {
      if (!curr) return true;
      if (curr === baseCurrency) return true;
      if (exchangeRates[curr] && Number(exchangeRates[curr]) > 0) return true;

      // Special fallback check for USD/CDF dual-currency pair with legacy rate
      const legacyRate = Number(tenantDetails?.current_exchange_rate || 0);
      if (
        ((baseCurrency === 'USD' && curr === 'CDF') ||
          (baseCurrency === 'CDF' && curr === 'USD')) &&
        legacyRate > 0
      ) {
        return true;
      }
      return false;
    },
    [baseCurrency, exchangeRates, tenantDetails?.current_exchange_rate]
  );

  const [pendingImages, setPendingImages] = React.useState<File[]>([]);
  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const barcodeInputRef = React.useRef<HTMLInputElement>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);

  const isEditing = Boolean(product);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as any,
    defaultValues: {
      barcode: '',
      name: '',
      price: 0,
      price_currency: baseCurrency,
      stock_quantity: 0,
      unit_of_measure: 'Pcs',
      category: null,
      is_active: true,
      cost_price: 0,
      cost_price_currency: baseCurrency,
      description: '',
    },
  });

  const selectedSellingCurrency = form.watch('price_currency');
  const selectedCostCurrency = form.watch('cost_price_currency');
  const costPriceValue = form.watch('cost_price');

  const isSellingCurrencyMissingRate = !hasExchangeRate(selectedSellingCurrency);
  const isCostCurrencyMissingRate =
    Boolean(costPriceValue && costPriceValue > 0) && !hasExchangeRate(selectedCostCurrency);

  // Auto-focus barcode input on modal open for hardware barcode scanners
  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        barcodeInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Synchronize form values whenever modal opens or active product changes
  React.useEffect(() => {
    if (!open) {
      setPendingImages([]);
      setShowAdvanced(false);
      return;
    }

    if (product) {
      const firstVariant = product.variants?.[0];
      form.reset({
        barcode: firstVariant?.barcode || firstVariant?.sku || '',
        name: product.name,
        price: firstVariant?.price ? Number(firstVariant.price) : 0,
        price_currency: firstVariant?.price_currency || baseCurrency,
        stock_quantity: Number(firstVariant?.stock_quantity ?? firstVariant?.total_stock ?? 0),
        unit_of_measure: firstVariant?.unit_of_measure || 'Pcs',
        category: product.category ? String(product.category) : null,
        is_active: product.is_active ?? true,
        cost_price: firstVariant?.cost_price ? Number(firstVariant.cost_price) : 0,
        cost_price_currency: firstVariant?.cost_price_currency || baseCurrency,
        description: product.description || '',
      });
    } else {
      form.reset({
        barcode: '',
        name: '',
        price: 0,
        price_currency: baseCurrency,
        stock_quantity: 0,
        unit_of_measure: 'Pcs',
        category: null,
        is_active: true,
        cost_price: 0,
        cost_price_currency: baseCurrency,
        description: '',
      });
    }
    setPendingImages([]);
  }, [product, open, form, baseCurrency]);

  const handleGenerateBarcode = () => {
    const code = generateBarcode();
    form.setValue('barcode', code, { shouldValidate: true, shouldDirty: true });
    nameInputRef.current?.focus();
  };

  // Intercept 'Enter' from barcode scanner so it moves to Name without submitting early
  const handleBarcodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nameInputRef.current?.focus();
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    // 1. Verify exchange rate for selling currency if not primary
    if (!hasExchangeRate(values.price_currency)) {
      toast.error(
        `Cannot save product: No exchange rate configured for selling currency ${values.price_currency}. Please set its exchange rate in Settings > Finances first.`
      );
      return;
    }

    // 2. Verify exchange rate for purchase/cost currency if cost price is set and not primary
    if (
      values.cost_price &&
      values.cost_price > 0 &&
      !hasExchangeRate(values.cost_price_currency)
    ) {
      toast.error(
        `Cannot save product: No exchange rate configured for purchase currency ${values.cost_price_currency}. Please set its exchange rate in Settings > Finances first.`
      );
      return;
    }

    try {
      const code = values.barcode.trim();
      const unit = values.unit_of_measure?.trim() || 'Pcs';
      const currency = values.price_currency?.trim() || baseCurrency;
      const costCurrency = values.cost_price_currency?.trim() || baseCurrency;

      const variantsData: Partial<VariantFormData>[] = [
        {
          id: product?.variants?.[0]?.id,
          sku: code,
          barcode: code,
          price: values.price,
          price_currency: currency,
          stock_quantity: values.stock_quantity,
          unit_of_measure: unit,
          cost_price: values.cost_price || null,
          cost_price_currency: costCurrency,
          attributes: {
            currency,
            cost_currency: costCurrency,
            unit,
          },
        },
      ];

      const productPayload: ProductFormData = {
        name: values.name.trim(),
        description: values.description?.trim() || '',
        category: values.category ?? null,
        is_active: values.is_active,
        variants: variantsData,
      };

      let productId = product?.id;

      if (!isEditing) {
        const created = await createProduct.mutateAsync(productPayload);
        productId = created.id;
      } else if (productId) {
        await updateProduct.mutateAsync({ id: productId, data: productPayload });
      }

      // Upload pending images if any
      if (pendingImages.length > 0 && productId) {
        for (const file of pendingImages) {
          try {
            await uploadProductImage.mutateAsync({ productId, file });
          } catch (err) {
            console.error('Failed to upload image:', err);
          }
        }
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };

  const isSaving =
    createProduct.isPending || updateProduct.isPending || uploadProductImage.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[88vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border/60">
        <DialogHeader className="p-5 border-b border-border/40 shrink-0">
          <DialogTitle className="text-base font-semibold tracking-tight text-foreground flex items-center gap-2">
            <Package className="size-4 text-primary" />
            <span>{isEditing ? t('editProduct') : t('addProduct')}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            {isEditing
              ? 'Update barcode, price, stock, currency, and unit details.'
              : 'Scan barcode or auto-generate code to add product immediately.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit as any)}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* 1. Barcode / SKU (Scan-First) */}
              <FormField
                control={form.control}
                name="barcode"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                        <ScanBarcode className="size-3.5 text-primary" />
                        <span>Barcode / SKU</span>
                      </FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateBarcode}
                        className="h-6.5 text-[11px] px-2 rounded-md gap-1 font-normal text-muted-foreground hover:text-foreground"
                      >
                        <Sparkles className="size-3 text-amber-500" />
                        <span>Generate Barcode</span>
                      </Button>
                    </div>
                    <FormControl>
                      <Input
                        {...field}
                        ref={(e) => {
                          field.ref(e);
                          (barcodeInputRef as any).current = e;
                        }}
                        onKeyDown={handleBarcodeKeyDown}
                        placeholder="Scan with barcode gun or click Generate"
                        className="h-8.5 text-xs font-mono rounded-md"
                      />
                    </FormControl>
                    <FormDescription className="text-[11px] text-muted-foreground">
                      Point a hardware barcode scanner here or click Generate for local goods.
                    </FormDescription>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* 2. Product Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium">Product Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        ref={(e) => {
                          field.ref(e);
                          (nameInputRef as any).current = e;
                        }}
                        placeholder="e.g. Pain Maison 500g, Savon Boma"
                        className="h-8.5 text-xs rounded-md"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              {/* 3. Price with Currency & Initial Stock with Editable Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Price + Currency Addon */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-foreground">Selling Price</Label>
                  <div className="flex rounded-md shadow-xs">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          className="h-8.5 text-xs rounded-r-none border-r-0 focus-visible:z-10"
                          {...field}
                        />
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="price_currency"
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || baseCurrency}
                        >
                          <SelectTrigger className="h-8.5 w-[92px] text-xs font-semibold rounded-l-none bg-muted/30 shrink-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-md">
                            {availableCurrencies.map((c) => {
                              const hasRate = hasExchangeRate(c);
                              return (
                                <SelectItem key={c} value={c} className="text-xs font-medium">
                                  {c} {c === baseCurrency ? '(Base)' : !hasRate ? '⚠️' : ''}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  {isSellingCurrencyMissingRate && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="size-3" />
                      <span>
                        No exchange rate set for {selectedSellingCurrency}. Set rate in Settings &gt; Finances.
                      </span>
                    </p>
                  )}
                  {form.formState.errors.price && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.price.message}
                    </p>
                  )}
                </div>

                {/* Stock + Unit of Measure Datalist */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-foreground">Initial Stock &amp; Unit</Label>
                  <div className="flex rounded-md shadow-xs">
                    <FormField
                      control={form.control}
                      name="stock_quantity"
                      render={({ field }) => (
                        <Input
                          type="number"
                          step="1"
                          min="0"
                          placeholder="0"
                          className="h-8.5 text-xs rounded-r-none border-r-0 focus-visible:z-10"
                          {...field}
                        />
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="unit_of_measure"
                      render={({ field }) => (
                        <div className="relative shrink-0 w-[105px]">
                          <Input
                            list="units-datalist"
                            placeholder="Unit (Pcs)"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="h-8.5 text-xs rounded-l-none bg-muted/30 font-medium"
                          />
                          <datalist id="units-datalist">
                            {STANDARD_UNITS.map((u) => (
                              <option key={u} value={u} />
                            ))}
                          </datalist>
                        </div>
                      )}
                    />
                  </div>
                  {form.formState.errors.stock_quantity && (
                    <p className="text-[11px] text-destructive">
                      {form.formState.errors.stock_quantity.message}
                    </p>
                  )}
                </div>
              </div>

              {/* 4. Category (100% Optional) & Active Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium">
                        Category <span className="text-muted-foreground font-normal">(Optional)</span>
                      </FormLabel>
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
                          <SelectTrigger className="h-8 text-xs rounded-md">
                            <SelectValue placeholder="-- None / Uncategorized --" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-md">
                          <SelectItem value="none" className="text-xs">
                            -- None / Uncategorized --
                          </SelectItem>
                          {categories.map((cat) => (
                            <SelectItem
                              key={String(cat.id)}
                              value={String(cat.id)}
                              className="text-xs"
                            >
                              {cat.name}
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
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border border-border/50 p-2 sm:mt-5.5">
                      <div className="space-y-0.5">
                        <FormLabel className="text-xs font-medium cursor-pointer">
                          Active in Catalog
                        </FormLabel>
                        <FormDescription className="text-[10px] text-muted-foreground">
                          Available on POS
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* 5. Compact Product Image Upload */}
              <div className="pt-2">
                <ProductImageUpload
                  productId={product?.id}
                  existingImages={product?.images || []}
                  pendingImages={pendingImages}
                  onPendingImagesChange={setPendingImages}
                />
              </div>

              {/* 6. Expandable "+ Advanced Details" Accordion */}
              <div className="pt-2 border-t border-border/40">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors py-1"
                >
                  {showAdvanced ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                  <span>
                    {showAdvanced
                      ? 'Hide Advanced Options'
                      : '+ Cost Price (Purchase) & Description (Optional)'}
                  </span>
                </button>

                {showAdvanced && (
                  <div className="space-y-3 pt-3 bg-muted/20 p-3 rounded-lg border border-border/40 mt-1">
                    {/* Compound Cost Price + Currency Input */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">
                        Cost Price (Purchase Price)
                      </Label>
                      <div className="flex rounded-md shadow-xs">
                        <FormField
                          control={form.control}
                          name="cost_price"
                          render={({ field }) => (
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              className="h-8.5 text-xs rounded-r-none border-r-0 focus-visible:z-10 bg-background"
                              {...field}
                            />
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="cost_price_currency"
                          render={({ field }) => (
                            <Select
                              onValueChange={field.onChange}
                              value={field.value || baseCurrency}
                            >
                              <SelectTrigger className="h-8.5 w-[92px] text-xs font-semibold rounded-l-none bg-muted/40 shrink-0">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="rounded-md">
                                {availableCurrencies.map((c) => {
                                  const hasRate = hasExchangeRate(c);
                                  return (
                                    <SelectItem key={c} value={c} className="text-xs font-medium">
                                      {c} {c === baseCurrency ? '(Base)' : !hasRate ? '⚠️' : ''}
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>
                      {isCostCurrencyMissingRate && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                          <AlertCircle className="size-3 shrink-0" />
                          <span>
                            No exchange rate set for purchase currency {selectedCostCurrency}. Set rate in Settings &gt; Finances.
                          </span>
                        </p>
                      )}
                      {form.formState.errors.cost_price && (
                        <p className="text-[11px] text-destructive">
                          {form.formState.errors.cost_price.message}
                        </p>
                      )}
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Optional specifications or vendor notes..."
                              className="min-h-[60px] text-xs resize-none rounded-md"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="p-4 border-t border-border/40 bg-muted/20 shrink-0 flex justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-md"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-md font-medium"
                disabled={isSaving || isSellingCurrencyMissingRate || isCostCurrencyMissingRate}
              >
                {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
