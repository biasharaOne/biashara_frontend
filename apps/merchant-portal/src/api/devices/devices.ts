import api from '@/api/axios';

export type DeviceType = 'LOCAL_SERVER' | 'POS_TABLET' | 'MOBILE_PHONE';

export interface RegisteredDevice {
  id: string;
  name: string;
  device_type: DeviceType;
  mac_address: string;
  is_active: boolean;
  is_online: boolean;
  last_seen_at: string | null;
  app_version: string;
  created_at: string;
}

export interface CreateDevicePayload {
  name: string;
  device_type: DeviceType;
  mac_address: string;
  app_version?: string;
  is_active?: boolean;
}

export interface UpdateDevicePayload {
  name?: string;
  device_type?: DeviceType;
  is_active?: boolean;
  app_version?: string;
}

interface PaginatedDevicesResponse {
  results: RegisteredDevice[];
  count: number;
}

export const devicesService = {
  list: async (params?: {
    device_type?: string;
    is_active?: boolean;
    search?: string;
  }): Promise<RegisteredDevice[]> => {
    const query = new URLSearchParams();
    if (params?.device_type && params.device_type !== 'ALL') {
      query.set('device_type', params.device_type);
    }
    if (typeof params?.is_active === 'boolean') {
      query.set('is_active', String(params.is_active));
    }
    if (params?.search) {
      query.set('search', params.search);
    }
    const qs = query.toString();
    const response = await api.get<RegisteredDevice[] | PaginatedDevicesResponse>(
      `devices/${qs ? `?${qs}` : ''}`,
    );
    if (Array.isArray(response.data)) {
      return response.data;
    }
    return response.data.results || [];
  },

  create: async (payload: CreateDevicePayload): Promise<RegisteredDevice> => {
    const response = await api.post<RegisteredDevice>('devices/', payload);
    return response.data;
  },

  update: async (id: string, payload: UpdateDevicePayload): Promise<RegisteredDevice> => {
    const response = await api.patch<RegisteredDevice>(`devices/${id}/`, payload);
    return response.data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`devices/${id}/`);
  },
};
