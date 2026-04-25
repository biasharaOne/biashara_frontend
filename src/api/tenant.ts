import api from './axios';

export interface CreateTenantPayload {
  name: string;
  phone: string;
  currency?: string;
  exchange_rate?: string;
  address?: string;
  business_email?: string;
  tax_id?: string;
  commerce_reg?: string;
  website?: string;
}

export interface TenantResponse {
  id: string;
  name: string;
  phone: string;
  currency: string;
  exchange_rate: string;
  owner: string;
}

export const tenantService = {
  /**
   * Updates the tenant's business profile (Address, NIF, RCCM, etc.).
   */
  updateProfile: async (data: Partial<CreateTenantPayload>): Promise<any> => {
    const response = await api.patch('tenants/profile/', data);
    return response.data;
  },

  /**
   * Updates the tenant's core settings (Currency, Exchange Rate).
   */
  updateSettings: async (data: { base_currency: string; current_exchange_rate: string }): Promise<any> => {
    const response = await api.patch('tenants/me/', data);
    return response.data;
  },

  /**
   * Fetches details of a specific tenant.
   */
  getTenant: async (id: string): Promise<TenantResponse> => {
    const response = await api.get(`tenants/${id}/`);
    return response.data;
  },
};
