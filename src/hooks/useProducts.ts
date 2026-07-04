import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';

export interface ProductImage {
  id: string;
  image: string;
  url: string;
  alt_text: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  barcode: string;
  price: string | number;
  stock_quantity: number;
  attributes_display: string[];
  images: ProductImage[];
}

export interface Product {
  id: string;
  name: string;
  category: string | null;
  category_name: string | null;
  brand: string | null;
  description: string;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface PaginatedProducts {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}

export const useProducts = (search?: string, category?: string) => {
  return useQuery({
    queryKey: ['products', search, category],
    queryFn: async (): Promise<Product[]> => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      
      const response = await api.get<PaginatedProducts>(`/products/?${params.toString()}`);
      return response.data.results;
    },
    staleTime: 60000,
  });
};
