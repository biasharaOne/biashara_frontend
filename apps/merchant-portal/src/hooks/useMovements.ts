import { useQuery } from '@tanstack/react-query';
import { movementService } from '@/api/inventory/movements';

export const MOVEMENT_KEYS = {
  all: ['movements'] as const,
  list: (variantId?: string, warehouseId?: string, type?: string) => ['movements', variantId, warehouseId, type] as const,
};

export function useMovements(variantId?: string, warehouseId?: string, type?: string) {
  return useQuery({
    queryKey: MOVEMENT_KEYS.list(variantId, warehouseId, type),
    queryFn: () => movementService.getMovements(variantId, warehouseId, type),
    staleTime: 60000,
  });
}
