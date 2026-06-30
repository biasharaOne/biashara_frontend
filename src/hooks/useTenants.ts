'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/axios';
import { toast } from 'sonner';

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  is_active: boolean;
  base_currency: string;
  current_exchange_rate: string;
  storage_used_bytes: number;
  subscription: {
    plan_name: string;
    status: string;
    current_period_end: string;
  } | null;
  business_profile: {
    email: string;
    phone: string;
    logo: string | null;
  } | null;
  created_at: string;
  is_deleted?: boolean;
}

export interface TenantsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Tenant[];
}

export interface TenantFilters {
  search?: string;
  name?: string;
  uuid?: string;
  is_active?: boolean;
  plan?: string;
  page?: number;
}

const fetchTenants = async (filters: TenantFilters): Promise<TenantsResponse> => {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.name) params.append('name', filters.name);
  if (filters.uuid) params.append('uuid', filters.uuid);
  if (filters.is_active !== undefined) params.append('is_active', filters.is_active.toString());
  if (filters.plan) params.append('plan', filters.plan);
  if (filters.page) params.append('page', filters.page.toString());

  const response = await api.get<TenantsResponse>(`platform-admin/tenants/?${params.toString()}`);
  return response.data;
};

export const useTenants = (filters: TenantFilters, options: any = {}) => {
  return useQuery<TenantsResponse>({
    queryKey: ['tenants', filters],
    queryFn: () => fetchTenants(filters),
    placeholderData: (previousData: any) => previousData,
    staleTime: 5000,
    ...options
  });
};

export interface CreateTenantInput {
  name: string;
  subdomain: string;
  admin_email: string;
  admin_name: string;
  plan: string;
  base_currency: string;
}

export const useTenantActions = () => {
  const queryClient = useQueryClient();

  // Create Tenant
  const createTenant = useMutation({
    mutationFn: async (data: CreateTenantInput) => {
      console.log('🚀 [createTenant] Sending payload:', data);
      const response = await api.post('platform-admin/tenants/', data);
      console.log('✅ [createTenant] Success response:', response.data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      toast.success('New organization launched successfully');
    },
    onError: (error: any) => {
      console.error('❌ [createTenant] Error response:', error.response?.data);
      
      const errorData = error.response?.data;
      let errorMessage = 'Failed to create organization';

      if (errorData) {
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (typeof errorData === 'object') {
          // Extract first field-specific error
          const firstField = Object.keys(errorData)[0];
          const fieldError = errorData[firstField];
          errorMessage = Array.isArray(fieldError) ? `${firstField}: ${fieldError[0]}` : `${firstField}: ${fieldError}`;
        }
      }

      toast.error(errorMessage);
    }
  });

  // Toggle Activation
  const toggleActivation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch(`platform-admin/tenants/${id}/status/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      toast.success('Tenant status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update tenant status');
    }
  });

  // Impersonate
  const impersonate = useMutation({
    mutationFn: async (id: string) => {
      console.log('🛡️ [impersonate] Initiating session for tenant:', id);
      const response = await api.post(`platform-admin/tenants/${id}/impersonation-token/`);
      console.log('✅ [impersonate] Success response:', response.data);
      return response.data;
    },
    onSuccess: (data) => {
      const { impersonation_url } = data;
      if (impersonation_url) {
        console.log('🚀 [impersonate] Opening session in new tab:', impersonation_url);
        window.open(impersonation_url, '_blank');
        toast.success('Impersonation session started');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to start impersonation session');
    }
  });

  // Soft Delete
  const softDelete = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`platform-admin/tenants/${id}/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      toast.success('Tenant decommissioned successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete tenant');
    }
  });

  return {
    createTenant,
    toggleActivation,
    impersonate,
    softDelete
  };
};
