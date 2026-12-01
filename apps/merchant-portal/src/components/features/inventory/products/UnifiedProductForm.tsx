'use client';

import * as React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslations } from 'next-intl';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Form } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Product, ProductFormData, VariantFormData } from '@/api/inventory/products';
import { useCreateProduct, useUpdateProduct, useDeleteVariant, useUploadProductImage } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { useIsMobile } from '@/hooks/use-mobile';
import { ProductImageUpload } from './ProductImageUpload';
import { ProductDetailsSection } from './ProductDetailsSection';
import { ProductVariantsSection } from './ProductVariantsSection';

interface UnifiedProductFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

const variantSchema = z.object({
  id: z.union([z.string(), z.number()]).optional(), // For existing variants
  sku: z.string().min(1, 'SKU is required'),
  price: z.coerce.number().min(0, 'Price must be >= 0'),
  stock_quantity: z.coerce.number().min(0).default(0),
  attributes: z.record(z.string(), z.string()).default({}), // e.g., { Size: 'M', Color: 'Red' }
  optionValue1: z.string().optional(),
  optionValue2: z.string().optional(),
});

const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  category: z.union([z.string(), z.number()]).nullable().optional(),
  is_active: z.boolean().default(true),
  
  // Base fields if no variants
  base_price: z.coerce.number().min(0).optional(),
  base_sku: z.string().optional(),
  base_quantity: z.coerce.number().min(0).optional(),

  // Toggle for advanced mode
  has_variants: z.boolean().default(false),
  
  // Options definition (e.g. Size, Color)
  optionName1: z.string().optional(),
  optionName2: z.string().optional(),

  variants: z.array(variantSchema).optional(),
});

type ProductFormValues = z.infer<typeof formSchema>;

export function UnifiedProductForm({ open, onOpenChange, product }: UnifiedProductFormProps) {
  const t = useTranslations('Inventory.Products');
  const isMobile = useIsMobile();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteVariantMutation = useDeleteVariant();
  const uploadProductImage = useUploadProductImage();
  const [pendingImages, setPendingImages] = React.useState<File[]>([]);

  const { data: categories = [] } = useCategories();
  
  const isEditing = !!product;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      name: '',
      description: '',
      category: null,
      is_active: true,
      has_variants: false,
      base_price: 0,
      base_sku: '',
      base_quantity: 0,
      variants: [],
      optionName1: 'Size',
      optionName2: 'Color',
    },
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
    control: form.control,
    name: 'variants',
  });

  const hasVariants = form.watch('has_variants');

  React.useEffect(() => {
    if (product) {
      const isAdvanced = product.variants && product.variants.length > 1; 
      
      // Try to infer option names from the first variant's attributes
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
        category: product.category,
        is_active: product.is_active,
        has_variants: isAdvanced,
        base_price: product.variants?.[0]?.price ? Number(product.variants[0].price) : 0,
        base_sku: product.variants?.[0]?.sku || '',
        base_quantity: product.variants?.[0]?.stock_quantity || 0,
        optionName1: opt1,
        optionName2: opt2,
        variants: product.variants?.map(v => {
           const attrValues = Object.values(v.attributes || {});
           return {
             id: v.id,
             sku: v.sku,
             price: Number(v.price),
             stock_quantity: v.stock_quantity,
             optionValue1: attrValues[0] || '',
             optionValue2: attrValues[1] || '',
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
        variants: [],
        optionName1: 'Size',
        optionName2: 'Color',
      });
    }
    setPendingImages([]);
  }, [product, form, open]);

  const onSubmit = async (values: ProductFormValues) => {
    try {
      const variantsData: Partial<VariantFormData>[] = [];
      if (!values.has_variants) {
        variantsData.push({
          id: product?.variants?.[0]?.id,
          sku: values.base_sku || `SKU-${Date.now()}`,
          price: values.base_price || 0,
          stock_quantity: values.base_quantity || 0,
          attributes: {},
        });
      } else {
        for (const v of values.variants || []) {
          const attributes: Record<string, string> = {};
          if (values.optionName1 && v.optionValue1) attributes[values.optionName1] = v.optionValue1;
          if (values.optionName2 && v.optionValue2) attributes[values.optionName2] = v.optionValue2;
          
          variantsData.push({
            id: v.id,
            sku: v.sku,
            price: v.price,
            stock_quantity: v.stock_quantity,
            attributes,
          });
        }
      }

      const productPayload: ProductFormData = {
        name: values.name,
        description: values.description,
        category: values.category || null,
        is_active: values.is_active,
        variants: variantsData,
      };

      let productId = product?.id;

      if (!isEditing) {
        const newProduct = await createProduct.mutateAsync(productPayload);
        productId = newProduct.id;
      } else if (productId) {
        await updateProduct.mutateAsync({ id: productId, data: productPayload });
      }

      // Upload any pending images
      if (pendingImages.length > 0 && productId) {
        for (const file of pendingImages) {
          try {
            await uploadProductImage.mutateAsync({ productId, file });
          } catch (e) {
            console.error('Failed to upload a pending image', e);
          }
        }
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save product/variants', error);
    }
  };

  const isSaving = createProduct.isPending || updateProduct.isPending || uploadProductImage.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? 'bottom' : 'right'}
        className={
          isMobile
            ? 'h-[90vh] rounded-t-xl flex flex-col p-0 bg-background/95 backdrop-blur-sm shadow-2xl'
            : 'sm:max-w-[700px] flex flex-col h-full overflow-hidden p-0 bg-background/95 backdrop-blur-sm border-l shadow-2xl'
        }
      >
        <div className="p-6 border-b bg-card">
          <SheetTitle className="text-2xl font-light tracking-tight">
            {isEditing ? t('editProduct') : t('addProduct')}
          </SheetTitle>
          <SheetDescription className="mt-1.5 text-muted-foreground">
            {t('description')}
          </SheetDescription>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit as any)} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              <ProductDetailsSection form={form} categories={categories} />

              {/* Images */}
              <div className="pt-6 border-t border-muted/30">
                <ProductImageUpload 
                  productId={product?.id} 
                  existingImages={product?.images || []} 
                  pendingImages={pendingImages}
                  onPendingImagesChange={setPendingImages}
                />
              </div>

              <ProductVariantsSection 
                form={form} 
                variantFields={variantFields} 
                appendVariant={appendVariant} 
                removeVariant={removeVariant} 
                hasVariants={hasVariants} 
                product={product} 
                onDeleteVariant={(id, productId) => deleteVariantMutation.mutate({ id, productId })}
              />

            </div>

            <div className="p-6 border-t bg-card mt-auto flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('form.cancel')}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? t('form.saving') : t('form.save')}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
