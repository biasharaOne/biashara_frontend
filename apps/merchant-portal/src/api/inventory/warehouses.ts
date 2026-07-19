import api from '../axios';
import { z } from 'zod';

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address?: string;
  is_active: boolean;
}

export const CreateWarehouseSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  code: z.string().optional(),
  address: z.string().optional(),
  is_active: z.boolean(),
});

export type CreateWarehousePayload = z.infer<typeof CreateWarehouseSchema>;

export const fetchWarehouses = async (): Promise<Warehouse[]> => {
  const response = await api.get('inventory/warehouses/');
  return response.data.results || response.data;
};

export const createWarehouse = async (payload: CreateWarehousePayload): Promise<Warehouse> => {
  const response = await api.post('inventory/warehouses/', payload);
  return response.data;
};

export const updateWarehouse = async (id: string, payload: CreateWarehousePayload): Promise<Warehouse> => {
  const response = await api.patch(`inventory/warehouses/${id}/`, payload);
  return response.data;
};

export const deleteWarehouse = async (id: string): Promise<void> => {
  await api.delete(`inventory/warehouses/${id}/`);
};
