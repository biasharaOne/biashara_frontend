import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/api/reports/analytics';

export const ANALYTICS_KEYS = {
  overview: (days: number) => ['analytics', 'overview', days] as const,
  inventory: ['analytics', 'inventory'] as const,
  financials: ['analytics', 'financials'] as const,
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

export function useFinancialIntelligence() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.financials,
    queryFn: () => analyticsService.getFinancialIntelligence(),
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
