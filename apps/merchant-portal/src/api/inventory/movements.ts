import api from '@/api/axios';

export interface StockMovement {
  id: string;
  variant: string;
  variant_sku: string;
  product_name?: string;
  barcode?: string;
  unit_of_measure?: string;
  from_warehouse: string | null;
  to_warehouse: string | null;
  quantity: string | number;
  unit_cost?: string | number | null;
  currency?: string;
  type: 'RECEIPT' | 'TRANSFER' | 'SALE' | 'ADJUSTMENT' | 'RETURN'; // Expected types based on typical inventory systems
  user_name: string;
  reference: string;
  created_at: string;
  metadata: Record<string, any>;
}

export const movementService = {
  /**
   * Fetches stock movements/ledger
   */
  getMovements: async (variantId?: string, warehouseId?: string, type?: string): Promise<StockMovement[]> => {
    const params = new URLSearchParams();
    if (variantId) params.append('variant', variantId);
    if (warehouseId) params.append('warehouse', warehouseId);
    if (type) params.append('type', type);

    const response = await api.get(`inventory/movements/?${params.toString()}`);
    return response.data.results || response.data;
  },
};
