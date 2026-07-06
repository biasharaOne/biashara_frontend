  import api from './axios';

export interface TenantBusinessProfile {
  address: string;
  phone: string;
  email: string;
  tax_id: string;
  commerce_reg: string;
  website: string;
  logo: string | null;
}

export interface TenantSettingsJSON {
  pos_auto_print_receipt?: boolean;
  pos_receipt_footer?: string;
  pos_receipt_header?: string;
  pos_allow_negative_inventory?: boolean;
  pos_allow_manual_discounts?: boolean;
  pos_require_customer?: boolean;
  tax_mode?: 'inclusive' | 'exclusive';
  tax_rate_percent?: number;
  exchange_rates?: Record<string, number>;
  [key: string]: any;
}

export interface TenantDetails {
  id: string;
  name: string;
  subdomain: string;
  is_active: boolean;
  base_currency: string;
  current_exchange_rate: string;
  storage_used_bytes: number;
  settings: TenantSettingsJSON;
  business_profile: TenantBusinessProfile;
  subscription: {
    plan_name: string;
    plan_slug: string;
    status: string;
    current_period_end: string;
  } | null;
  created_at: string;
}

export const tenantService = {
  /**
   * Fetches details of the current authenticated user's tenant.
   */
  getMe: async (): Promise<TenantDetails> => {
    const response = await api.get('tenants/me/');
    return response.data;
  },

  /**
   * Fetches business profile of the current authenticated user's tenant.
   */
  getProfile: async (): Promise<TenantBusinessProfile> => {
    const response = await api.get('tenants/profile/');
    return response.data;
  },

  /**
   * Updates the tenant's business profile (Address, NIF, RCCM, etc.).
   */
  updateProfile: async (data: Partial<TenantBusinessProfile>): Promise<TenantBusinessProfile> => {
    const response = await api.patch('tenants/profile/', data);
    return response.data;
  },

  /**
   * Updates the tenant's core settings (Currency, Exchange Rate, JSON settings).
   */
  updateSettings: async (data: Partial<{
    name: string;
    base_currency: string;
    current_exchange_rate: string | number;
    settings: TenantSettingsJSON;
  }>): Promise<TenantDetails> => {
    const response = await api.patch('tenants/me/', data);
    return response.data;
  },
};
