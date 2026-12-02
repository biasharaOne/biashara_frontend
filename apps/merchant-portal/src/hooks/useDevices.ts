import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CreateDevicePayload,
  devicesService,
  PosSettings,
  UpdateDevicePayload,
} from '@/api/devices/devices';

export const DEVICE_KEYS = {
  all: ['devices'] as const,
  list: (params?: { device_type?: string; is_active?: boolean; search?: string }) =>
    ['devices', 'list', params] as const,
  posSettings: ['pos', 'settings'] as const,
};

export function useDevices(params?: {
  device_type?: string;
  is_active?: boolean;
  search?: string;
}) {
  return useQuery({
    queryKey: DEVICE_KEYS.list(params),
    queryFn: () => devicesService.list(params),
    staleTime: 20000,
  });
}

export function useCreateDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDevicePayload) => devicesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEVICE_KEYS.all });
    },
  });
}

export function useUpdateDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDevicePayload }) =>
      devicesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEVICE_KEYS.all });
    },
  });
}

export function useDeleteDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => devicesService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEVICE_KEYS.all });
    },
  });
}

export function usePosSettings() {
  return useQuery({
    queryKey: DEVICE_KEYS.posSettings,
    queryFn: () => devicesService.getPosSettings(),
    staleTime: 60000,
  });
}

export function useUpdatePosSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<PosSettings>) => devicesService.updatePosSettings(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(DEVICE_KEYS.posSettings, updated);
    },
  });
}
