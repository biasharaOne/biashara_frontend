import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  invoiceService,
  GenerateInvoicePayload,
  DeliverInvoicePayload,
} from '@/api/sales/invoices';

export const INVOICE_KEYS = {
  all: ['invoices'] as const,
  list: (filters?: Record<string, string | undefined>) => ['invoices', filters] as const,
};

export function useInvoices(filters?: { document_type?: string; search?: string }) {
  return useQuery({
    queryKey: INVOICE_KEYS.list(filters),
    queryFn: () => invoiceService.getInvoices(filters),
    staleTime: 15000,
  });
}

export function useGenerateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerateInvoicePayload) => invoiceService.generateInvoice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_KEYS.all });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || 'Failed to generate invoice');
    },
  });
}

export function useVerifyInvoice() {
  return useMutation({
    mutationFn: (file: File) => invoiceService.verifyInvoice(file),
  });
}

export function useDeliverInvoice() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: DeliverInvoicePayload }) =>
      invoiceService.deliverInvoice(id, data),
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || 'Failed to deliver invoice');
    },
  });
}
