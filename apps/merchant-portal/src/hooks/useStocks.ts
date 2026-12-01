import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { stockService, AdjustStockPayload, TransferStockPayload } from '@/api/inventory/stocks';

export const STOCK_KEYS = {
  all: ['stocks'] as const,
  list: (warehouseId?: string, variantId?: string) => ['stocks', warehouseId, variantId] as const,
};

function extractStockError(error: any, fallback: string): string {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data.message === 'string' && data.message) return data.message;
  if (typeof data.detail === 'string' && data.detail) return data.detail;
  if (Array.isArray(data.currency) && data.currency.length > 0) return String(data.currency[0]);
  return fallback;
}

export function useStocks(warehouseId?: string, variantId?: string) {
  return useQuery({
    queryKey: STOCK_KEYS.list(warehouseId, variantId),
    queryFn: () => stockService.getStocks(warehouseId, variantId),
    staleTime: 15000,
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AdjustStockPayload) => stockService.adjustStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      queryClient.invalidateQueries({ queryKey: ['adjustments'] });
      toast.success('Stock updated successfully');
    },
    onError: (error: any) => {
      toast.error(extractStockError(error, 'Failed to adjust stock'));
    },
  });
}

export function useTransferStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TransferStockPayload) => stockService.transferStock(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STOCK_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['movements'] });
      toast.success('Stock transferred successfully');
    },
    onError: (error: any) => {
      toast.error(extractStockError(error, 'Failed to transfer stock'));
    },
  });
}
