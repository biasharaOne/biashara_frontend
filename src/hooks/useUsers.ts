'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/axios';
import { toast } from 'sonner';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'OWNER' | 'ADMIN' | 'STAFF' | 'CUSTOMER';
  is_active: boolean;
  is_verified: boolean;
  must_change_password: boolean;
  last_login: string | null;
  date_joined: string;
  tenant: {
    id: string;
    name: string;
    subdomain: string;
  } | null;
  is_platform_employee?: boolean;
}

export interface UsersResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: User[];
}

export interface UserStats {
  total_users: number;
  active_today: number;
  pending_verification: number;
  staff_count: number;
}

export interface UserFilters {
  search?: string;
  role?: string;
  tenant_id?: string;
  plan_id?: string;
  is_active?: boolean;
  page?: number;
}

const fetchUsers = async (filters: UserFilters): Promise<UsersResponse> => {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.role) params.append('role', filters.role);
  if (filters.tenant_id) params.append('tenant_id', filters.tenant_id);
  if (filters.plan_id) params.append('plan_id', filters.plan_id);
  if (filters.is_active !== undefined) params.append('is_active', filters.is_active.toString());
  if (filters.page) params.append('page', filters.page.toString());

  const response = await api.get<UsersResponse>(`platform-admin/users/?${params.toString()}`);
  return response.data;
};

const fetchUserStats = async (): Promise<UserStats> => {
  const response = await api.get<UserStats>('platform-admin/users/stats/');
  return response.data;
};

export const useUsers = (filters: UserFilters) => {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: () => fetchUsers(filters),
    placeholderData: (previousData) => previousData,
    staleTime: 10000,
  });
};

export const useUserStats = () => {
  return useQuery({
    queryKey: ['users-stats'],
    queryFn: fetchUserStats,
    staleTime: 30000, // Stats can be slightly more stale
  });
};

export const useUserActions = () => {
  const queryClient = useQueryClient();

  // Toggle Activation
  const toggleActivation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch(`platform-admin/users/${id}/status/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users-stats'] });
      toast.success('User status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update user status');
    }
  });

  // Manual Verification
  const verifyUser = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`platform-admin/users/${id}/verification/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users-stats'] });
      toast.success('User email verified manually');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to verify user');
    }
  });

  // Password Reset Trigger
  const triggerPasswordReset = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`platform-admin/users/${id}/password-reset-email/`);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Password reset email sent to user');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to trigger password reset');
    }
  });

  // Direct Impersonation
  const impersonateUser = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`platform-admin/users/${id}/impersonation-token/`);
      return response.data;
    },
    onSuccess: (data) => {
      const { impersonation_url } = data;
      if (impersonation_url) {
        window.open(impersonation_url, '_blank');
        toast.success('Impersonation session started');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to start impersonation');
    }
  });

  // Session Revocation + Account Deactivation (Kill-Switch)
  const revokeSessions = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`platform-admin/users/${id}/sessions/`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users-stats'] });
      toast.success('User revoked and account deactivated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to revoke user account');
    }
  });

  // Role Migration (Superuser only)
  const migrateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const response = await api.patch(`platform-admin/users/${id}/role/`, { role });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User role migrated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to migrate role (Superuser only)');
    }
  });

  // Forced Password Policy
  const forcePasswordChange = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.post(`platform-admin/users/${id}/password-change-requirement/`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User forced to change password on next login');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to force password change');
    }
  });

  // Create Platform Employee
  const createEmployee = useMutation({
    mutationFn: async (data: { email: string; name: string; role: 'staff' | 'admin' }) => {
      const response = await api.post('platform-admin/users/employees/', data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users-stats'] });
      toast.success(`Success! Invitation email sent to ${data.name}.`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to onboard platform employee');
    }
  });

  return {
    toggleActivation,
    verifyUser,
    triggerPasswordReset,
    forcePasswordChange,
    impersonateUser,
    revokeSessions,
    migrateRole,
    createEmployee,
  };
};
