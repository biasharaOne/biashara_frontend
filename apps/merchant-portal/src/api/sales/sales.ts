import api from '@/api/axios';

export type SaleStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'FULFILLED'
  | 'CANCELLED';

export type SalePaymentMethod =
  | 'CASH'
  | 'M_PESA'
  | 'AIRTEL'
  | 'ORANGE'
  | 'AFRIMONEY'
  | 'BANK'
  | 'DEBT'
  | 'MIXED';

export interface SaleItem {
  id: string;
  variant: string;
  variant_name: string;
  sku: string;
  warehouse: string;
  warehouse_name: string;
  quantity: string | number;
  unit_price: string | number;
  subtotal: string | number;
}

export interface Sale {
  id: string;
  customer: string | null;
  customer_name: string | null;
  user: string | null;
  cashier_name: string | null;
  total_amount: string | number;
  paid_amount: string | number;
  debt_amount: string | number;
  currency: string;
  effective_exchange_rate: string | number;
  payment_method: SalePaymentMethod;
  status: SaleStatus;
  reference: string;
  metadata: Record<string, any>;
  created_at: string;
  items: SaleItem[];
}

export const salesService = {
  getSales: async (params?: {
    status?: string;
    payment_method?: string;
    customer?: string;
    search?: string;
  }): Promise<Sale[]> => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.payment_method) query.append('payment_method', params.payment_method);
    if (params?.customer) query.append('customer', params.customer);
    if (params?.search) query.append('search', params.search);
    const qs = query.toString();
    const response = await api.get(`sales/${qs ? `?${qs}` : ''}`);
    return response.data.results || response.data;
  },

  markPaid: async (id: string): Promise<{ status: SaleStatus }> => {
    const response = await api.post(`sales/${id}/mark_paid/`);
    return response.data;
  },

  fulfillSale: async (id: string): Promise<{ status: SaleStatus }> => {
    const response = await api.post(`sales/${id}/fulfill/`);
    return response.data;
  },

  cancelSale: async (id: string): Promise<{ status: SaleStatus }> => {
    const response = await api.post(`sales/${id}/cancel/`);
    return response.data;
  },
};
