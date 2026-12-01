import api from '@/api/axios';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface PaymentTransaction {
  id: string;
  amount: string | number;
  currency: string;
  original_amount: string | number | null;
  original_currency: string | null;
  exchange_rate: string | number;
  status: PaymentStatus;
  payment_method: string;
  sale: string | null;
  sale_reference: string | null;
  customer: string | null;
  customer_name: string | null;
  user: string | null;
  user_name: string | null;
  reference: string;
  metadata: Record<string, any>;
  created_at: string;
}

export const paymentService = {
  getPayments: async (params?: {
    status?: string;
    payment_method?: string;
    currency?: string;
    search?: string;
  }): Promise<PaymentTransaction[]> => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.payment_method) query.append('payment_method', params.payment_method);
    if (params?.currency) query.append('currency', params.currency);
    if (params?.search) query.append('search', params.search);
    const qs = query.toString();
    const response = await api.get(`payments/transactions/${qs ? `?${qs}` : ''}`);
    return response.data.results || response.data;
  },
};
