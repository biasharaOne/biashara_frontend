import { useQuery } from '@tanstack/react-query';
import { paymentService } from '@/api/sales/payments';

export const PAYMENT_KEYS = {
  all: ['payments'] as const,
  list: (filters?: Record<string, string | undefined>) => ['payments', filters] as const,
};

export function usePayments(filters?: {
  status?: string;
  payment_method?: string;
  currency?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: PAYMENT_KEYS.list(filters),
    queryFn: () => paymentService.getPayments(filters),
    staleTime: 15000,
  });
}
