import api from '@/api/axios';
import { Warehouse } from './warehouses';
import { ProductVariant } from './products';

export interface Stock {
  id: string;
  warehouse: string;
  warehouse_name: string;
  variant: string;
  variant_details: ProductVariant;
  quantity: string | number;
  last_counted_at: string | null;
}

export interface AdjustStockPayload {
  variant_id: string | number;
  warehouse_id: string;
  quantity: number;
  unit_cost?: number;
  currency?: string;
  reference?: string;
  metadata?: Record<string, any>;
}

export interface TransferStockPayload {
  variant_id: string | number;
  from_warehouse_id: string;
  to_warehouse_id: string;
  quantity: number;
  reference?: string;
}

export interface RecordAdjustmentPayload {
  variant_id: string | number;
  warehouse_id: string;
  quantity: number; // Signed: negative for loss/damage, positive for found/audit
  reference?: string;
  metadata?: {
    reason?: 'DAMAGE' | 'LOSS' | 'CORRECTION' | 'EXPIRED' | 'OTHER';
    direction?: 'DEDUCTION' | 'ADDITION';
    notes?: string;
  };
}

export const stockService = {
  /**
   * Fetches all stock records
   */
  getStocks: async (warehouseId?: string, variantId?: string): Promise<Stock[]> => {
    const params = new URLSearchParams();
    if (warehouseId) params.append('warehouse', warehouseId);
    if (variantId) params.append('variant', variantId);

    const response = await api.get(`inventory/stocks/?${params.toString()}`);
    return response.data.results || response.data;
  },

  /**
   * Adjusts stock via receipt (Adds stock)
   */
  adjustStock: async (payload: AdjustStockPayload): Promise<void> => {
    await api.post('inventory/actions/receipts/', payload);
  },

  /**
   * Transfers stock between warehouses
   */
  transferStock: async (payload: TransferStockPayload): Promise<void> => {
    await api.post('inventory/actions/transfers/', payload);
  },

  /**
   * Records stock adjustment (shrinkage, damage, loss, audit corrections)
   */
  recordAdjustment: async (payload: RecordAdjustmentPayload): Promise<void> => {
    await api.post('inventory/actions/adjustments/', payload);
  },
};
