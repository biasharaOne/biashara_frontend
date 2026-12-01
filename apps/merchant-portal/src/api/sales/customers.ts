import api from '@/api/axios';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  credit_limit: string | number;
  total_debt: string | number;
  is_active: boolean;
  created_at: string;
}

export interface CustomerPayload {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  credit_limit?: number | string;
  is_active?: boolean;
}

export interface DebtRecord {
  id: string;
  customer: string;
  customer_name: string;
  customer_phone: string;
  amount: string | number;
  type: string;
  user_name: string;
  reference: string;
  metadata: Record<string, any>;
  created_at: string;
}

export type DebtPaymentMethod =
  | 'CASH'
  | 'MPESA'
  | 'AIRTEL_MONEY'
  | 'ORANGE_MONEY'
  | 'MOMO'
  | 'MOBILE_MONEY';

export interface DebtPaymentPayload {
  amount: number;
  method: DebtPaymentMethod;
  reference?: string;
}

export const customerService = {
  getCustomers: async (search?: string): Promise<Customer[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    const qs = params.toString();
    const response = await api.get(`customers/profiles/${qs ? `?${qs}` : ''}`);
    return response.data.results || response.data;
  },

  createCustomer: async (payload: CustomerPayload): Promise<Customer> => {
    const response = await api.post('customers/profiles/', payload);
    return response.data;
  },

  updateCustomer: async (id: string, payload: Partial<CustomerPayload>): Promise<Customer> => {
    const response = await api.patch(`customers/profiles/${id}/`, payload);
    return response.data;
  },

  deleteCustomer: async (id: string): Promise<void> => {
    await api.delete(`customers/profiles/${id}/`);
  },

  getDebtHistory: async (customerId: string): Promise<DebtRecord[]> => {
    const response = await api.get(`customers/profiles/${customerId}/debt-history/`);
    return response.data.results || response.data;
  },

  recordPayment: async (customerId: string, payload: DebtPaymentPayload): Promise<Customer> => {
    const response = await api.post(`customers/profiles/${customerId}/payments/`, payload);
    return response.data;
  },
};
