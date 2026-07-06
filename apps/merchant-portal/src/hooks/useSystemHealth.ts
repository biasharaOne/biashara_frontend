import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import api from '@/api/axios';

export interface SystemHealthData {
  status: 'healthy' | 'degraded';
  checks: {
    database: 'up' | 'down';
    redis: 'up' | 'down';
    cache: 'up' | 'down';
  };
}

const fetchSystemHealth = async (): Promise<SystemHealthData> => {
  try {
    const response = await api.get<SystemHealthData>('/health/');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.status === 503) {
      // The backend returns 503 with the specific degraded checks.
      return error.response.data as SystemHealthData;
    }
    // If it's a completely different error (e.g. 500 or Network Error),
    // default to a completely degraded state.
    return {
      status: 'degraded',
      checks: {
        database: 'down',
        redis: 'down',
        cache: 'down',
      },
    };
  }
};

export const useSystemHealth = (options: any = {}) => {
  return useQuery<SystemHealthData>({
    queryKey: ['system-health'],
    queryFn: fetchSystemHealth,
    refetchInterval: 30000,
    staleTime: 10000,
    ...options
  });
};

export interface SystemMetricsData {
  time: string;
  latency: number;
  memory: number;
  cpu?: number;
}

const fetchSystemMetrics = async (): Promise<SystemMetricsData[]> => {
  const response = await api.get<{system_metrics: SystemMetricsData[], recent_api_requests: any[]}>('/health/metrics/');
  return response.data.system_metrics;
};


export const useSystemMetrics = () => {
  return useQuery({
    queryKey: ['system-metrics'],
    queryFn: fetchSystemMetrics,
    refetchInterval: 30000,
    staleTime: 10000,
  });
};

