import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { salesService } from '@/api/sales/sales';

export const SALES_KEYS = {
  all: ['sales'] as const,
  list: (filters?: Record<string, string | undefined>) => ['sales', filters] as const,
};

export function useSales(filters?: {
  status?: string;
  payment_method?: string;
  customer?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: SALES_KEYS.list(filters),
    queryFn: () => salesService.getSales(filters),
    staleTime: 15000,
  });
}

export function useMarkSalePaid() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => salesService.markPaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || 'Failed to update sale status');
    },
  });
}

export function useFulfillSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => salesService.fulfillSale(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || 'Failed to fulfill sale');
    },
  });
}

export function useCancelSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => salesService.cancelSale(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || 'Failed to cancel sale');
    },
  });
}
