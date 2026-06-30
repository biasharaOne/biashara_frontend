import axiosInstance from './axios';
import { getApiUrl } from './config';

export interface PlanQuotas {
  max_users: number;
  max_products: number;
  storage_mb: number;
  max_branches: number;
  [key: string]: number;
}

export interface PlanFeatures {
  pos_module: boolean;
  inventory_tracking: boolean;
  advanced_analytics: boolean;
  api_access: boolean;
  custom_domain: boolean;
  [key: string]: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string;
  price_monthly: string | number;
  price_yearly: string | number;
  currency: string;
  is_active: boolean;
  is_public: boolean;
  is_deleted: boolean;
  trial_days: number;
  quotas: PlanQuotas;
  features: PlanFeatures;
  active_subscriptions_count: number;
  created_at: string;
}

export interface PlanFilters {
  search?: string;
  is_active?: boolean | 'all';
  is_deleted?: boolean | 'all';
}

const PLANS_BASE_URL = '/platform-admin/plans/';

export const plansApi = {
  getPlans: async (filters: PlanFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.is_active !== undefined) params.append('is_active', String(filters.is_active));
    if (filters.is_deleted !== undefined) params.append('is_deleted', String(filters.is_deleted));

    const response = await axiosInstance.get(getApiUrl(`${PLANS_BASE_URL}?${params.toString()}`));
    return response.data;
  },

  getPlan: async (id: string) => {
    const response = await axiosInstance.get(getApiUrl(`${PLANS_BASE_URL}${id}/`));
    return response.data;
  },

  createPlan: async (data: Partial<SubscriptionPlan>) => {
    const response = await axiosInstance.post(getApiUrl(PLANS_BASE_URL), data);
    return response.data;
  },

  updatePlan: async (id: string, data: Partial<SubscriptionPlan>) => {
    const response = await axiosInstance.patch(getApiUrl(`${PLANS_BASE_URL}${id}/`), data);
    return response.data;
  },

  deletePlan: async (id: string) => {
    const response = await axiosInstance.delete(getApiUrl(`${PLANS_BASE_URL}${id}/`));
    return response.data;
  },

  restorePlan: async (id: string) => {
    const response = await axiosInstance.post(getApiUrl(`${PLANS_BASE_URL}${id}/restoration/`));
    return response.data;
  }
};
