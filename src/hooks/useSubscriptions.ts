import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionsApi, SubscriptionFilters, PaymentMethod, SubscriptionStats, PulseEvent } from '@/api/subscriptions';
export type { Subscription, UpgradeRequest, PaymentMethod, SubscriptionFilters, SubscriptionStats, PulseEvent } from '@/api/subscriptions';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

export const useSubscriptions = (filters: SubscriptionFilters = {}) => {
  return useQuery({
    queryKey: ['subscriptions', filters],
    queryFn: () => subscriptionsApi.getSubscriptions(filters),
  });
};

export const useUpgradeRequests = (filters: { page?: number } = {}) => {
  return useQuery({
    queryKey: ['upgrade-requests', filters],
    queryFn: () => subscriptionsApi.getUpgradeRequests(filters),
  });
};

export const usePaymentHistory = (subscriptionId: string | null) => {
  return useQuery({
    queryKey: ['payment-history', subscriptionId],
    queryFn: () => subscriptionId ? subscriptionsApi.getPaymentHistory(subscriptionId) : null,
    enabled: !!subscriptionId,
  });
};

export const useSubscriptionStats = (options: any = {}) => {
  return useQuery<SubscriptionStats>({
    queryKey: ['subscription-stats'],
    queryFn: () => subscriptionsApi.getStats(),
    ...options
  });
};

export const usePlatformPulse = (options: any = {}) => {
  return useQuery<PulseEvent[]>({
    queryKey: ['platform-pulse'],
    queryFn: () => subscriptionsApi.getPulse(),
    refetchInterval: 30000, // Refresh every 30 seconds for the pulse feel
    ...options
  });
};

export const useSubscriptionActions = () => {
  const queryClient = useQueryClient();

  const validateMutation = useMutation({
    mutationFn: ({ id, data }: { 
      id: string; 
      data: { amount: number; method: PaymentMethod; days: number; reference: string; notes?: string; plan_id?: string } 
    }) => subscriptionsApi.validateSubscription(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['subscription-stats'] });
      
      const expiryMsg = data.new_expiry ? ` (New expiry: ${new Date(data.new_expiry).toLocaleDateString()})` : '';
      const stackMsg = data.is_stacking ? 'Consecutive payment stacked.' : 'Subscription validated successfully.';
      
      toast.success(`${stackMsg}${expiryMsg}`);
    },
    onError: (error: any) => {
      if (error.response?.status === 409) {
        toast.error('Transaction reference already exists. Please use a unique reference.');
      } else {
        toast.error(error.response?.data?.message || 'Failed to validate subscription');
      }
    },
  });

  const toggleBlockMutation = useMutation({
    mutationFn: (id: string) => subscriptionsApi.toggleBlock(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast.success('Subscription block status updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update block status');
    },
  });

  const processUpgradeMutation = useMutation({
    mutationFn: ({ id, data }: { 
      id: string; 
      data: { action: 'APPROVE' | 'REJECT'; notes?: string } 
    }) => subscriptionsApi.processUpgradeRequest(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['upgrade-requests'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      toast.success(`Request ${variables.data.action.toLowerCase()}ed successfully`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to process upgrade request');
    },
  });

  return {
    validate: validateMutation.mutateAsync,
    isValidating: validateMutation.isPending,
    toggleBlock: toggleBlockMutation.mutateAsync,
    isToggling: toggleBlockMutation.isPending,
    processUpgrade: processUpgradeMutation.mutateAsync,
    isProcessing: processUpgradeMutation.isPending,
  };
};

export function useRequestUpgrade() {
  const { user } = useAuth();
  
  const mutation = useMutation({
    mutationFn: (planId: string) => subscriptionsApi.requestUpgrade(planId),
    onSuccess: () => {
      toast.success('Upgrade request submitted successfully! Our team will review it shortly.');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit upgrade request');
    },
  });

  return {
    requestUpgrade: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
  };
}
