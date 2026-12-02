import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/api/reports/analytics';

export const ANALYTICS_KEYS = {
  overview: (days: number) => ['analytics', 'overview', days] as const,
  inventory: ['analytics', 'inventory'] as const,
  inventoryIntelligence: (days: number) => ['analytics', 'inventory-intelligence', days] as const,
  financials: (days: number) => ['analytics', 'financials', days] as const,
  salesIntelligence: (days: number) => ['analytics', 'sales-intelligence', days] as const,
};

export function useAnalyticsOverview(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.overview(days),
    queryFn: () => analyticsService.getOverview(days),
    staleTime: 30000,
  });
}

export function useInventoryAnalytics() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.inventory,
    queryFn: () => analyticsService.getInventoryAnalytics(),
    staleTime: 30000,
  });
}

export function useInventoryIntelligence(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.inventoryIntelligence(days),
    queryFn: () => analyticsService.getInventoryIntelligence(days),
    staleTime: 30000,
  });
}

export function useFinancialIntelligence(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.financials(days),
    queryFn: () => analyticsService.getFinancialIntelligence(days),
    staleTime: 30000,
  });
}

export function useSalesIntelligence(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.salesIntelligence(days),
    queryFn: () => analyticsService.getSalesIntelligence(days),
    staleTime: 30000,
  });
}
