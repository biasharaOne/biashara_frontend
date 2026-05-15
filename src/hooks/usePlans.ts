import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { plansApi, PlanFilters, SubscriptionPlan } from '@/api/plans';
import { toast } from 'sonner';

export const usePlans = (filters: PlanFilters = {}) => {
  const queryClient = useQueryClient();

  const plansQuery = useQuery({
    queryKey: ['plans', filters],
    queryFn: () => plansApi.getPlans(filters),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<SubscriptionPlan>) => plansApi.createPlan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      toast.success('Plan created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create plan');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SubscriptionPlan> }) =>
      plansApi.updatePlan(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      toast.success('Plan updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update plan');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => plansApi.deletePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Plan archived successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete plan');
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => plansApi.restorePlan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      toast.success('Plan restored successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to restore plan');
    },
  });

  return {
    plans: plansQuery.data?.results || [],
    isLoading: plansQuery.isLoading,
    isError: plansQuery.isError,
    error: plansQuery.error,
    createPlan: createMutation.mutateAsync,
    updatePlan: updateMutation.mutateAsync,
    deletePlan: deleteMutation.mutateAsync,
    restorePlan: restoreMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isRestoring: restoreMutation.isPending,
  };
};

export const usePlan = (id: string | null) => {
  return useQuery({
    queryKey: ['plan', id],
    queryFn: () => (id ? plansApi.getPlan(id) : null),
    enabled: !!id,
  });
};

