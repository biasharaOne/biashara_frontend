import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/api/reports/analytics';

export const ANALYTICS_KEYS = {
  overview: (days: number) => ['analytics', 'overview', days] as const,
  inventory: ['analytics', 'inventory'] as const,
  inventoryIntelligence: (days: number) => ['analytics', 'inventory-intelligence', days] as const,
  financials: (days: number) => ['analytics', 'financials', days] as const,
  salesIntelligence: (days: number) => ['analytics', 'sales-intelligence', days] as const,
  customerIntelligence: (days: number) => ['analytics', 'customer-intelligence', days] as const,
  staffIntelligence: (days: number) => ['analytics', 'staff-intelligence', days] as const,
  home: ['analytics', 'home'] as const,
  posZReport: (date?: string) => ['analytics', 'pos-z-report', date || 'today'] as const,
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

export function useCustomerIntelligence(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.customerIntelligence(days),
    queryFn: () => analyticsService.getCustomerIntelligence(days),
    staleTime: 30000,
  });
}

export function useStaffIntelligence(days = 30) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.staffIntelligence(days),
    queryFn: () => analyticsService.getStaffIntelligence(days),
    staleTime: 30000,
  });
}

export function useDashboardHome() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.home,
    queryFn: () => analyticsService.getHomeSummary(),
    staleTime: 15000,
  });
}

export function usePosZReport(date?: string) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.posZReport(date),
    queryFn: () => analyticsService.getPosZReport(date),
    staleTime: 15000,
  });
}
