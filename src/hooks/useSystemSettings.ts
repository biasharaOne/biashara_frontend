import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/client';
import { toast } from 'sonner';

export interface SystemSettings {
  maintenance_mode: boolean;
  public_registration: boolean;
  default_currency: string;
  support_email: string;
  force_mfa_admins: boolean;
  session_ip_locking: boolean;
  admin_password_expiry_days: number;
  primary_alert_email: string;
  slack_webhook_url: string;
}

export function useSystemSettings() {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: ['system-settings'],
    queryFn: async () => {
      const { data } = await api.get<SystemSettings>('/platform-admin/settings/');
      return data;
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (newSettings: Partial<SystemSettings>) => {
      const { data } = await api.patch<SystemSettings>('/platform-admin/settings/', newSettings);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-settings'] });
      toast.success('System settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update settings');
    },
  });

  return {
    settings: settingsQuery.data,
    isLoading: settingsQuery.isLoading,
    isError: settingsQuery.isError,
    updateSettings,
  };
}
