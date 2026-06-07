import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantService, TenantBusinessProfile, TenantSettingsJSON } from '@/api/tenant';
import { toast } from 'sonner';

export function useTenantSettings() {
  const queryClient = useQueryClient();

  // Fetch the main tenant details (includes financial and POS settings)
  const {
    data: tenantDetails,
    isLoading: isDetailsLoading,
    error: detailsError,
  } = useQuery({
    queryKey: ['tenant', 'me'],
    queryFn: tenantService.getMe,
  });

  // Fetch the business profile
  const {
    data: businessProfile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ['tenant', 'profile'],
    queryFn: tenantService.getProfile,
  });

  // Mutation to update core settings
  const { mutate: updateSettings, isPending: isUpdatingSettings } = useMutation({
    mutationFn: (data: Partial<{
      name: string;
      base_currency: string;
      current_exchange_rate: string | number;
      settings: TenantSettingsJSON;
    }>) => tenantService.updateSettings(data),
    onSuccess: (updatedData) => {
      queryClient.setQueryData(['tenant', 'me'], updatedData);
      toast.success('Settings updated successfully');
    },
    onError: (error: Error | unknown) => {
      const err = error as any;
      toast.error(err?.response?.data?.detail || 'Failed to update settings');
    },
  });

  // Mutation to update business profile
  const { mutate: updateProfile, isPending: isUpdatingProfile } = useMutation({
    mutationFn: (data: Partial<TenantBusinessProfile>) => tenantService.updateProfile(data),
    onSuccess: (updatedData) => {
      queryClient.setQueryData(['tenant', 'profile'], updatedData);
      toast.success('Business profile updated successfully');
    },
    onError: (error: Error | unknown) => {
      const err = error as any;
      toast.error(err?.response?.data?.detail || 'Failed to update business profile');
    },
  });

  return {
    tenantDetails,
    businessProfile,
    isLoading: isDetailsLoading || isProfileLoading,
    error: detailsError || profileError,
    updateSettings,
    isUpdatingSettings,
    updateProfile,
    isUpdatingProfile,
  };
}
