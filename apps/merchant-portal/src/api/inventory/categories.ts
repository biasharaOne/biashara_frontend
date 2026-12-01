import api from '@/api/axios';

export type CategoryId = string | number;

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  description: string;
  parent: CategoryId | null;
  children: Category[];
  ordering: number;
  is_active: boolean;
  created_at: string;
}

export interface CategoryFormData {
  name: string;
  description?: string;
  parent?: CategoryId | null;
  ordering?: number;
  is_active?: boolean;
}

export const categoryService = {
  /**
   * Fetches all categories
   */
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('products/categories/');
    // If backend uses pagination, this might be response.data.results
    return response.data.results || response.data;
  },

  /**
   * Creates a new category
   */
  createCategory: async (data: CategoryFormData): Promise<Category> => {
    const response = await api.post('products/categories/', data);
    return response.data;
  },

  /**
   * Updates an existing category
   */
  updateCategory: async (id: CategoryId, data: Partial<CategoryFormData>): Promise<Category> => {
    const response = await api.patch(`products/categories/${id}/`, data);
    return response.data;
  },

  /**
   * Deletes a category
   */
  deleteCategory: async (id: CategoryId): Promise<void> => {
    await api.delete(`products/categories/${id}/`);
  },
};
