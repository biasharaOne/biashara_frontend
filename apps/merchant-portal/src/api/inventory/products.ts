import api from '@/api/axios';
import { Category } from './categories';

export interface ProductImage {
  id: number;
  image: string;
  url: string;
  alt_text: string;
  is_feature: boolean;
  order: number;
}

export interface ProductVariant {
  id: number;
  product?: number; // Added to interface since we'll use it to link
  sku: string;
  barcode: string;
  price: string | number;
  price_currency?: string;
  compare_at_price?: string | number | null;
  cost_price?: string | number | null;
  cost_price_currency?: string;
  stock_quantity?: number;
  total_stock?: number;
  low_stock_threshold: number;
  unit_of_measure: string;
  weight?: string | number | null;
  attributes: Record<string, string>;
  is_active: boolean;
}

export interface Product {
  id: number;
  category: number | null;
  category_name: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  is_active: boolean;
  variants: ProductVariant[];
  images?: ProductImage[];
  created_at: string;
}

export interface ProductFormData {
  name: string;
  category?: number | null;
  description?: string;
  brand?: string;
  is_active?: boolean;
  variants?: Partial<VariantFormData>[];
}

export interface VariantFormData {
  id?: number;
  product: number;
  sku: string;
  barcode?: string;
  price: number | string;
  price_currency?: string;
  compare_at_price?: number | string | null;
  cost_price?: number | string | null;
  cost_price_currency?: string;
  stock_quantity?: number;
  low_stock_threshold?: number;
  unit_of_measure?: string;
  weight?: number | string | null;
  attributes?: Record<string, string>;
  is_active?: boolean;
}

export const productService = {
  /**
   * Fetches all products
   */
  getProducts: async (search?: string, category?: string): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    
    const response = await api.get(`products/?${params.toString()}`);
    return response.data.results || response.data;
  },

  /**
   * Creates a new product (base blueprint)
   */
  createProduct: async (data: ProductFormData): Promise<Product> => {
    const response = await api.post('products/', data);
    return response.data;
  },

  /**
   * Updates an existing product
   */
  updateProduct: async (id: number, data: Partial<ProductFormData>): Promise<Product> => {
    const response = await api.patch(`products/${id}/`, data);
    return response.data;
  },

  /**
   * Deletes a product
   */
  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`products/${id}/`);
  },

  /**
   * Creates a new variant for a product
   */
  createVariant: async (data: VariantFormData): Promise<ProductVariant> => {
    const response = await api.post('products/variants/', data);
    return response.data;
  },

  /**
   * Updates an existing variant
   */
  updateVariant: async (id: number, data: Partial<VariantFormData>): Promise<ProductVariant> => {
    const response = await api.patch(`products/variants/${id}/`, data);
    return response.data;
  },

  /**
   * Deletes a variant
   */
  deleteVariant: async (id: number): Promise<void> => {
    await api.delete(`products/variants/${id}/`);
  },

  /**
   * Uploads an image for a product
   */
  uploadProductImage: async (productId: number, file: File): Promise<ProductImage> => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post(`products/${productId}/upload_image/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
