'use client';

import * as React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslations } from 'next-intl';
import { Plus, Trash2, Layers, DollarSign, Package, AlertCircle } from 'lucide-react';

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
  useDeleteVariant,
  useUploadProductImage,
} from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { ProductImageUpload } from './ProductImageUpload';

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

const variantItemSchema = z.object({
  id: z.number().optional(),
  sku: z.string().optional(),
  price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  stock_quantity: z.coerce.number().min(0, 'Quantity must be 0 or greater').default(0),
  optionValue1: z.string().optional(),
  optionValue2: z.string().optional(),
  attributes: z.record(z.string(), z.string()).default({}),
});

const productFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  category: z.number().nullable().optional(),
  is_active: z.boolean().default(true),

  // Standard (Single Variant) Mode
  base_price: z.coerce.number().min(0, 'Price must be 0 or greater').optional(),
  base_sku: z.string().optional(),
  base_quantity: z.coerce.number().min(0, 'Quantity must be 0 or greater').optional(),

  // Multiple Variants Mode
  has_variants: z.boolean().default(false),
  optionName1: z.string().optional(),
  optionName2: z.string().optional(),
  variants: z.array(variantItemSchema).optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function ProductDialog({ open, onOpenChange, product }: ProductDialogProps) {
  const t = useTranslations('Inventory.Products');
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteVariantMutation = useDeleteVariant();
  const uploadProductImage = useUploadProductImage();
  const { data: categories = [] } = useCategories();

  const [pendingImages, setPendingImages] = React.useState<File[]>([]);
  const isEditing = Boolean(product);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as any,
    defaultValues: {
      name: '',
      description: '',
      category: null,
      is_active: true,
      has_variants: false,
      base_price: 0,
      base_sku: '',
      base_quantity: 0,
      optionName1: 'Size',
      optionName2: 'Color',
      variants: [],
    },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control: form.control,
    name: 'variants',
  });

  const hasVariants = form.watch('has_variants');

  // Synchronize form values whenever modal opens or active product changes
  React.useEffect(() => {
    if (!open) {
      setPendingImages([]);
      return;
    }

    if (product) {
      const isAdvanced = Boolean(product.variants && product.variants.length > 1);

      let opt1 = 'Size';
      let opt2 = 'Color';
      if (product.variants?.[0]?.attributes) {
        const keys = Object.keys(product.variants[0].attributes);
        if (keys[0]) opt1 = keys[0];
        if (keys[1]) opt2 = keys[1];
      }

      form.reset({
        name: product.name,
        description: product.description || '',
        category: product.category ?? null,
        is_active: product.is_active ?? true,
        has_variants: isAdvanced,
        base_price: product.variants?.[0]?.price ? Number(product.variants[0].price) : 0,
        base_sku: product.variants?.[0]?.sku || '',
        base_quantity: product.variants?.[0]?.stock_quantity ?? 0,
        optionName1: opt1,
        optionName2: opt2,
        variants:
          product.variants?.map((v) => {
            const attrValues = Object.values(v.attributes || {});
            return {
              id: v.id,
              sku: v.sku,
              price: Number(v.price),
              stock_quantity: v.stock_quantity,
              optionValue1: attrValues[0] || '',
              optionValue2: attrValues[1] || '',
              attributes: v.attributes || {},
            };
          }) || [],
      });
    } else {
      form.reset({
        name: '',
        description: '',
        category: null,
        is_active: true,
        has_variants: false,
        base_price: 0,
        base_sku: '',
        base_quantity: 0,
        optionName1: 'Size',
        optionName2: 'Color',
        variants: [],
      });
    }
    setPendingImages([]);
  }, [product, open, form]);

  const onSubmit = async (values: ProductFormValues) => {
    try {
      const variantsData: Partial<VariantFormData>[] = [];

      if (!values.has_variants) {
        // Simple single-variant product
        variantsData.push({
          id: product?.variants?.[0]?.id,
          sku: values.base_sku?.trim() || `SKU-${Date.now()}`,
          price: values.base_price ?? 0,
          stock_quantity: values.base_quantity ?? 0,
          attributes: {},
        });
      } else {
        // Multi-variant product
        const items = values.variants || [];
        for (let i = 0; i < items.length; i++) {
          const v = items[i];
          const attributes: Record<string, string> = {};
          if (values.optionName1 && v.optionValue1) {
            attributes[values.optionName1] = v.optionValue1;
          }
          if (values.optionName2 && v.optionValue2) {
            attributes[values.optionName2] = v.optionValue2;
          }

          variantsData.push({
            id: v.id,
            sku: v.sku?.trim() || `SKU-${Date.now()}-${i + 1}`,
            price: v.price ?? 0,
            stock_quantity: v.stock_quantity ?? 0,
            attributes,
          });
        }
      }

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
      <DialogContent className="sm:max-w-2xl max-h-[88vh] flex flex-col p-0 overflow-hidden rounded-lg border border-border/60">
        <DialogHeader className="p-5 border-b border-border/40 shrink-0">
          <DialogTitle className="text-base font-semibold tracking-tight text-foreground">
            {isEditing ? t('editProduct') : t('addProduct')}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground mt-0.5">
            {isEditing
              ? 'Update catalog details, pricing, and stock availability.'
              : 'Add a new item to your catalog with pricing and stock details.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit as any)}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Section 1: Basic Information */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel className="text-xs font-medium">Product Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. Organic Green Tea 250g"
                            className="h-8 text-xs rounded-md"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-[11px]" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium">Category</FormLabel>
                        <Select
                          onValueChange={(val) =>
                            field.onChange(val === 'none' || !val ? null : parseInt(val, 10))
                          }
                          value={field.value != null ? field.value.toString() : 'none'}
                        >
                          <FormControl>
                            <SelectTrigger className="h-8 text-xs rounded-md">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-md">
                            <SelectItem value="none" className="text-xs">
                              -- No Category --
                            </SelectItem>
                            {categories.map((cat) => (
                              <SelectItem
                                key={cat.id}
                                value={cat.id.toString()}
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
                      <FormItem className="flex items-center justify-between rounded-lg border border-border/50 p-2.5 sm:mt-5.5">
                        <div className="space-y-0.5">
                          <FormLabel className="text-xs font-medium cursor-pointer">
                            Active in Catalog
                          </FormLabel>
                          <FormDescription className="text-[11px] text-muted-foreground">
                            Visible on POS and store
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium">
                        Description <span className="text-muted-foreground font-normal">(Optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Short summary or item specifications..."
                          className="min-h-[70px] text-xs resize-none rounded-md"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Section 2: Pricing & Stock */}
              <div className="pt-4 border-t border-border/40 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Pricing & Inventory</h4>
                    <p className="text-[11px] text-muted-foreground">
                      Define pricing, quantity on hand, and optional variants.
                    </p>
                  </div>
                  <FormField
                    control={form.control}
                    name="has_variants"
                    render={({ field }) => (
                      <div className="flex items-center gap-2">
                        <Switch
                          id="has-variants-toggle"
                          checked={field.value}
                          onCheckedChange={(checked) => {
                            field.onChange(checked);
                            if (checked && variantFields.length === 0) {
                              appendVariant({
                                sku: '',
                                price: Number(form.getValues('base_price') || 0),
                                stock_quantity: Number(form.getValues('base_quantity') || 0),
                                optionValue1: '',
                                optionValue2: '',
                                attributes: {},
                              });
                            }
                          }}
                        />
                        <label
                          htmlFor="has-variants-toggle"
                          className="text-xs font-medium cursor-pointer select-none"
                        >
                          Multiple Variants
                        </label>
                      </div>
                    )}
                  />
                </div>

                {!hasVariants ? (
                  /* Standard Mode: Single Price & Stock */
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-muted/20 p-3 rounded-lg border border-border/40">
                    <FormField
                      control={form.control}
                      name="base_price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">Selling Price</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              className="h-8 text-xs rounded-md"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="base_quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">Stock on Hand</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="1"
                              min="0"
                              placeholder="0"
                              className="h-8 text-xs rounded-md"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="base_sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium">SKU / Barcode</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto-generated if blank"
                              className="h-8 text-xs rounded-md"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-[11px]" />
                        </FormItem>
                      )}
                    />
                  </div>
                ) : (
                  /* Multi-Variant Mode */
                  <div className="space-y-3 bg-muted/20 p-3 rounded-lg border border-border/40">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="optionName1"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs font-medium">Option 1 Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. Size"
                                className="h-8 text-xs rounded-md"
                                {...field}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="optionName2"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs font-medium">
                              Option 2 Name <span className="text-muted-foreground font-normal">(Optional)</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. Color"
                                className="h-8 text-xs rounded-md"
                                {...field}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Variant Matrix ({variantFields.length})
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs rounded-md"
                          onClick={() =>
                            appendVariant({
                              sku: '',
                              price: Number(form.getValues('base_price') || 0),
                              stock_quantity: 0,
                              optionValue1: '',
                              optionValue2: '',
                              attributes: {},
                            })
                          }
                        >
                          <Plus className="size-3 mr-1" />
                          Add Variant
                        </Button>
                      </div>

                      <div className="space-y-2">
                        {variantFields.map((fieldItem, idx) => (
                          <div
                            key={fieldItem.id}
                            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-background p-2.5 rounded-md border border-border/50"
                          >
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
                              <FormField
                                control={form.control}
                                name={`variants.${idx}.optionValue1`}
                                render={({ field }) => (
                                  <Input
                                    placeholder={form.watch('optionName1') || 'Option 1'}
                                    className="h-7.5 text-xs rounded-md"
                                    {...field}
                                  />
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`variants.${idx}.optionValue2`}
                                render={({ field }) => (
                                  <Input
                                    placeholder={form.watch('optionName2') || 'Option 2'}
                                    className="h-7.5 text-xs rounded-md"
                                    {...field}
                                  />
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`variants.${idx}.price`}
                                render={({ field }) => (
                                  <Input
                                    type="number"
                                    step="0.01"
                                    placeholder="Price"
                                    className="h-7.5 text-xs rounded-md"
                                    {...field}
                                  />
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`variants.${idx}.stock_quantity`}
                                render={({ field }) => (
                                  <Input
                                    type="number"
                                    placeholder="Stock"
                                    className="h-7.5 text-xs rounded-md"
                                    {...field}
                                  />
                                )}
                              />
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="size-7.5 p-0 text-muted-foreground hover:text-destructive shrink-0 self-end sm:self-center"
                              onClick={() => {
                                if (fieldItem.id && product?.id) {
                                  deleteVariantMutation.mutate({
                                    id: fieldItem.id as number,
                                    productId: product.id,
                                  });
                                }
                                removeVariant(idx);
                              }}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Product Media */}
              <div className="pt-4 border-t border-border/40">
                <ProductImageUpload
                  productId={product?.id}
                  existingImages={product?.images || []}
                  pendingImages={pendingImages}
                  onPendingImagesChange={setPendingImages}
                />
              </div>
            </div>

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
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Create Product'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
