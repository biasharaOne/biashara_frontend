import { create } from 'zustand';
import { CashierUser } from '@/types/pos';
import { edgeFetch } from '@/lib/api';

interface CashierAuthState {
  user: CashierUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLocked: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  loginWithPin: (identifier: string, pin: string) => Promise<boolean>;
  loginWithPassword: (identifier: string, password: string) => Promise<boolean>;
  lockTerminal: () => void;
  unlockWithPin: (pin: string) => Promise<boolean>;
  logout: () => void;
  initFromStorage: () => void;
}

export const useCashierAuthStore = create<CashierAuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLocked: false,
  isLoading: false,
  error: null,

  initFromStorage: () => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('biashara_pos_auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.token && parsed?.user) {
          set({
            user: parsed.user,
            token: parsed.token,
            isAuthenticated: true,
            isLocked: false,
          });
        }
      }
    } catch {
      // ignore
    }
  },

  loginWithPin: async (identifier: string, pin: string) => {
    set({ isLoading: true, error: null });

    // Call backend endpoint: POST /api/v1/users/auth/cashier-login/
    const response = await edgeFetch<{
      access: string;
      refresh?: string;
      user: any;
    }>('users/auth/cashier-login/', {
      method: 'POST',
      body: JSON.stringify({ identifier, pin }),
    });

    if (response.error || !response.data) {
      set({
        isLoading: false,
        error: response.error || 'Invalid identifier or PIN.',
      });
      return false;
    }

    const { access, user: rawUser } = response.data;
    const user: CashierUser = {
      id: rawUser.id,
      username: rawUser.username,
      email: rawUser.email,
      name: rawUser.name,
      full_name: rawUser.name || rawUser.username,
      role: rawUser.role,
      store_id: rawUser.tenant?.id || rawUser.store_id || '',
      store_name: rawUser.tenant?.name || rawUser.store_name || 'Downtown Store',
      has_pin: rawUser.has_pin,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem('biashara_pos_token', access);
      localStorage.setItem('biashara_pos_auth', JSON.stringify({ user, token: access }));
    }

    set({
      user,
      token: access,
      isAuthenticated: true,
      isLocked: false,
      isLoading: false,
      error: null,
    });
    return true;
  },

  loginWithPassword: async (identifier: string, password: string) => {
    set({ isLoading: true, error: null });

    // Call backend endpoint: POST /api/v1/users/auth/cashier-login/
    const response = await edgeFetch<{
      access: string;
      refresh?: string;
      user: any;
    }>('users/auth/cashier-login/', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });

    if (response.error || !response.data) {
      set({
        isLoading: false,
        error: response.error || 'Invalid identifier or password.',
      });
      return false;
    }

    const { access, user: rawUser } = response.data;
    const user: CashierUser = {
      id: rawUser.id,
      username: rawUser.username,
      email: rawUser.email,
      name: rawUser.name,
      full_name: rawUser.name || rawUser.username,
      role: rawUser.role,
      store_id: rawUser.tenant?.id || rawUser.store_id || '',
      store_name: rawUser.tenant?.name || rawUser.store_name || 'Downtown Store',
      has_pin: rawUser.has_pin,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem('biashara_pos_token', access);
      localStorage.setItem('biashara_pos_auth', JSON.stringify({ user, token: access }));
    }

    set({
      user,
      token: access,
      isAuthenticated: true,
      isLocked: false,
      isLoading: false,
      error: null,
    });
    return true;
  },

  lockTerminal: () => {
    set({ isLocked: true });
  },

  unlockWithPin: async (pin: string) => {
    const { user, loginWithPin } = get();
    if (!user) return false;
    return loginWithPin(user.username, pin);
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('biashara_pos_token');
      localStorage.removeItem('biashara_pos_auth');
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLocked: false,
      error: null,
    });
  },
}));
