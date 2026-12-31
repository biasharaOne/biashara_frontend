'use client';

import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/api/axios';
import { getApiUrl } from '@/api/config';

export interface PlatformAnalyticsPoint {
  date: string;
  label: string;
  subscription_revenue: number;
  platform_gmv: number;
  new_tenants: number;
  orders_count: number;
}

export interface PlatformTopTenant {
  id: string;
  name: string;
  subdomain: string;
  revenue: number;
  orders_count: number;
}

export interface PlatformAnalyticsResponse {
  days: number;
  summary: {
    total_gmv: number;
    total_subscription_revenue: number;
    total_tenants: number;
    active_tenants: number;
    paid_orders_count: number;
  };
  series: PlatformAnalyticsPoint[];
  top_tenants: PlatformTopTenant[];
}

export function usePlatformAnalytics(days: number = 30) {
  return useQuery<PlatformAnalyticsResponse>({
    queryKey: ['platform-analytics', days],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PlatformAnalyticsResponse>(
        getApiUrl(`/platform-admin/dashboard/analytics/?days=${days}`),
      );
      return data;
    },
    staleTime: 60_000,
  });
}
