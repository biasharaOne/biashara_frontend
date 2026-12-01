import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  customerService,
  CustomerPayload,
  DebtPaymentPayload,
} from '@/api/sales/customers';

export const CUSTOMER_KEYS = {
  all: ['customers'] as const,
  list: (search?: string) => ['customers', search] as const,
  debtHistory: (id: string) => ['customer-debt-history', id] as const,
};

function extractCustomerError(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data.message === 'string' && data.message) return data.message;
  if (typeof data.detail === 'string' && data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length > 0) {
    return String(data.non_field_errors[0]);
  }
  for (const val of Object.values(data)) {
    if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'string') {
      return val[0];
    }
    if (typeof val === 'string' && val) return val;
  }
  return fallback;
}

export function useCustomers(search?: string) {
  return useQuery({
    queryKey: CUSTOMER_KEYS.list(search),
    queryFn: () => customerService.getCustomers(search),
    staleTime: 15000,
  });
}

export function useCustomerDebtHistory(customerId?: string, enabled = true) {
  return useQuery({
    queryKey: CUSTOMER_KEYS.debtHistory(customerId || ''),
    queryFn: () => customerService.getDebtHistory(customerId!),
    enabled: Boolean(customerId) && enabled,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CustomerPayload) => customerService.createCustomer(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(extractCustomerError(error, 'Failed to create customer'));
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CustomerPayload> }) =>
      customerService.updateCustomer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(extractCustomerError(error, 'Failed to update customer'));
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => customerService.deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(extractCustomerError(error, 'Failed to delete customer'));
    },
  });
}

export function useRecordDebtPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ customerId, data }: { customerId: string; data: DebtPaymentPayload }) =>
      customerService.recordPayment(customerId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.debtHistory(variables.customerId) });
      queryClient.invalidateQueries({ queryKey: ['sales'] });
    },
    onError: (error: any) => {
      toast.error(extractCustomerError(error, 'Failed to record payment'));
    },
  });
}
