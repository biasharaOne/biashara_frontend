import axiosInstance from './axios';
import { getApiUrl } from './config';

export type SubscriptionStatus = 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'SUSPENDED';
export type PaymentMethod = 'BANK_TRANSFER' | 'CASH' | 'MOBILE_MONEY' | 'OTHER';

export interface Subscription {
  id: string;
  tenant: {
    id: string;
    name: string;
    subdomain: string;
  };
  plan: {
    id: string;
    name: string;
    slug: string;
  };
  status: SubscriptionStatus;
  is_blocked: boolean;
  current_period_start: string;
  current_period_end: string;
  trial_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
}

export interface UpgradeRequest {
  id: string;
  tenant: {
    id: string;
    name: string;
  };
  old_plan: {
    name: string;
  };
  new_plan: {
    id: string;
    name: string;
  };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes: string | null;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  amount: string | number;
  currency: string;
  method: PaymentMethod;
  reference: string;
  notes: string;
  status: 'COMPLETED' | 'FAILED' | 'PENDING';
  created_at: string;
}

export interface SubscriptionFilters {
  status?: SubscriptionStatus;
  plan?: string; // plan slug
  search?: string;
  page?: number;
}

export interface SubscriptionStats {
  active_subscribers_total: number;
  pending_upgrade_requests_total: number;
  past_due_subscriptions_total: number;
  monthly_recurring_revenue: number;
  total_revenue_actual: number;
  revenue_currency: string;
  revenue_delta_percent: number;
  tenant_growth_count: number;
  avg_revenue_per_tenant: number;
  platform_health_score: number;
  status_narrative: string;
  mrr_history: number[];
  tenant_history: number[];
  plan_distribution: {
    plan_id: string;
    plan_name: string;
    count: number;
  }[];
}

export interface PulseEvent {
  id: string;
  priority: 'P0' | 'P1' | 'P2';
  source: string;
  event_type: 'UPGRADE' | 'ALERT' | 'REVENUE' | 'TENANT';
  message: string;
  timestamp: string;
  metadata?: any;
}

const BASE_URL = '/platform-admin/subscriptions/';

export const subscriptionsApi = {
  getSubscriptions: async (filters: SubscriptionFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.plan) params.append('plan', filters.plan);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page.toString());

    const response = await axiosInstance.get(getApiUrl(`${BASE_URL}?${params.toString()}`));
    return response.data;
  },

  validateSubscription: async (id: string, data: {
    amount: number;
    method: PaymentMethod;
    days: number;
    reference: string;
    notes?: string;
    plan_id?: string;
  }) => {
    const response = await axiosInstance.post(getApiUrl(`${BASE_URL}${id}/validation/`), data);
    return response.data;
  },

  toggleBlock: async (id: string) => {
    const response = await axiosInstance.patch(getApiUrl(`${BASE_URL}${id}/status/`));
    return response.data;
  },

  getUpgradeRequests: async (filters: { page?: number } = {}) => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    const response = await axiosInstance.get(getApiUrl(`${BASE_URL}requests/?${params.toString()}`));
    return response.data;
  },

  processUpgradeRequest: async (id: string, data: {
    action: 'APPROVE' | 'REJECT';
    notes?: string;
  }) => {
    const response = await axiosInstance.patch(getApiUrl(`${BASE_URL}requests/${id}/status/`), data);
    return response.data;
  },

  getPaymentHistory: async (id: string) => {
    const response = await axiosInstance.get(getApiUrl(`${BASE_URL}${id}/payments/`));
    return response.data;
  },

  /**
   * (Tenant) Request a plan upgrade
   */
  requestUpgrade: async (planId: string): Promise<any> => {
    const response = await axiosInstance.post(getApiUrl('tenants/subscription-upgrade-requests/'), { plan: planId });
    return response.data;
  },

  /**
   * (Admin) Get stats for the subscription dashboard
   */
  getStats: async (): Promise<SubscriptionStats> => {
    const response = await axiosInstance.get(getApiUrl(`${BASE_URL}stats/`));
    return response.data;
  },

  /**
   * (Admin) Get the platform pulse stream
   */
  getPulse: async (): Promise<PulseEvent[]> => {
    const response = await axiosInstance.get(getApiUrl('platform-admin/dashboard/pulse/'));
    return response.data;
  },
};
