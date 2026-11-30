import { z } from 'zod';
import api from './axios';

// Role definitions based on the backend
export const StaffRole = z.enum(['staff_manager', 'staff_cashier']);
export type StaffRoleType = z.infer<typeof StaffRole>;

// Validation schema for creating a staff member
export const CreateStaffSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone_number: z.string().min(5, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
  role: StaffRole,
  username: z.string().min(3, 'Username must be at least 3 characters').optional().or(z.literal('')),
  assigned_warehouses: z.array(z.string()).optional(),
});

export type CreateStaffPayload = z.infer<typeof CreateStaffSchema>;

// Validation schema for editing a staff member
export const EditStaffSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone_number: z.string().optional().or(z.literal('')),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  username: z.string().min(3, 'Username must be at least 3 characters').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  role: StaffRole,
  assigned_warehouses: z.array(z.string()).optional(),
});

export type EditStaffPayload = z.infer<typeof EditStaffSchema>;

// API Calls
export const createStaffMember = async (payload: CreateStaffPayload) => {
  const response = await api.post('users/staff/', payload);
  return response.data;
};

export const fetchStaffMembers = async () => {
  // Using the users endpoint but filtering for staff roles
  const response = await api.get('users/?role__in=staff_manager,staff_cashier');
  return response.data;
};

export const updateStaffMember = async (id: string, payload: Partial<CreateStaffPayload> & { is_active?: boolean }) => {
  const response = await api.patch(`users/${id}/`, payload);
  return response.data;
};

export const deleteStaffMember = async (id: string) => {
  const response = await api.delete(`users/${id}/`);
  return response.data;
};

export interface SetStaffPinPayload {
  user_id?: string;
  pin: string;
  pin_confirm: string;
}

export const setStaffPin = async (payload: SetStaffPinPayload) => {
  const response = await api.post('users/auth/set-pin/', payload);
  return response.data;
};
