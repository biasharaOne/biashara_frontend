import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { productService, Product, ProductFormData, VariantFormData, ProductVariant, EntityId } from '@/api/inventory/products';

export type { Product, ProductVariant }; // Re-export for compatibility with ProductGrid

export const PRODUCT_KEYS = {
  all: ['products'] as const,
  list: (search?: string, category?: string) => ['products', search, category] as const,
  detail: (id: EntityId) => ['products', id] as const,
};

function extractProductError(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data.message === 'string' && data.message) return data.message;
  if (typeof data.detail === 'string' && data.detail) return data.detail;
  for (const field of ['variants', 'sku', 'barcode', 'price_currency', 'cost_price_currency']) {
    const val = data[field];
    if (Array.isArray(val) && val.length > 0) {
      const first = val[0];
      if (typeof first === 'string') return first;
      if (first && typeof first === 'object') {
        const nested = Object.values(first).flat()[0];
        if (typeof nested === 'string') return nested;
      }
    } else if (typeof val === 'string' && val) {
      return val;
    }
  }
  return fallback;
}

export const useProducts = (search?: string, category?: string) => {
  return useQuery({
    queryKey: PRODUCT_KEYS.list(search, category),
    queryFn: () => productService.getProducts(search, category),
    staleTime: 60000,
  });
};

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ProductFormData) => productService.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse'] });
      toast.success('Product created successfully');
    },
    onError: (error: any) => {
      toast.error(extractProductError(error, 'Failed to create product'));
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: EntityId; data: Partial<ProductFormData> }) => 
      productService.updateProduct(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse'] });
      toast.success('Product updated successfully');
    },
    onError: (error: any) => {
      toast.error(extractProductError(error, 'Failed to update product'));
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: EntityId) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      toast.success('Product deleted successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to delete product';
      toast.error(message);
    },
  });
}

// Variant hooks
export function useCreateVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VariantFormData) => productService.createVariant(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(variables.product) });
      toast.success('Variant created successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to create variant';
      toast.error(message);
    },
  });
}

export function useUpdateVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data, productId }: { id: EntityId; data: Partial<VariantFormData>; productId: EntityId }) => 
      productService.updateVariant(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(variables.productId) });
      toast.success('Variant updated successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to update variant';
      toast.error(message);
    },
  });
}

export function useDeleteVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, productId }: { id: EntityId; productId: EntityId }) => productService.deleteVariant(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(variables.productId) });
      toast.success('Variant deleted successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to delete variant';
      toast.error(message);
    },
  });
}

export function useUploadProductImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, file }: { productId: EntityId; file: File }) =>
      productService.uploadProductImage(productId, file),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.all });
      queryClient.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(variables.productId) });
      toast.success('Image uploaded successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to upload image';
      toast.error(message);
    },
  });
}
