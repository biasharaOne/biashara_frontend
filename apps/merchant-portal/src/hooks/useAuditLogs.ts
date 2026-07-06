'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  actor: {
    id: string;
    email: string;
    ip: string;
  };
  target: {
    type: string;
    id: string;
    name: string;
    display_name: string;
  };
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'PERMISSIONS' | 'ACCOUNT_LOCKED' | 'PAYMENTS' | 'INVOICES' | 'COLLECT_METRICS' | 'CACHE_FLUSH';
  category: string;
  change_set: Record<string, [any, any]> | null;
  context: {
    user_agent: string;
    request_id: string;
  };
}

export interface AuditLogsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AuditLogEntry[];
}

export interface AuditLogFilters {
  action?: string;
  category?: string;
  severity?: string;
  tenant_id?: string;
  user_id?: string;
  user_email?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
}

const fetchAuditLogs = async (filters: AuditLogFilters): Promise<AuditLogsResponse> => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value.toString());
  });

  const url = `platform-admin/audit-logs/?${params.toString()}`;
  const response = await api.get<AuditLogsResponse>(url);
  return response.data;
};

export const useAuditLogs = (filters: AuditLogFilters, options: any = {}) => {
  return useQuery<AuditLogsResponse>({
    queryKey: ['audit-logs', filters],
    queryFn: () => fetchAuditLogs(filters),
    placeholderData: (previousData: any) => previousData,
    staleTime: 5000,
    ...options
  });
};
