import { create } from 'zustand';
import { CashierUser, PosSettings, TenantContext } from '@/types/pos';
import { edgeFetch } from '@/lib/api';

const DEFAULT_POS_SETTINGS: PosSettings = {
  paper_size: '80mm',
  receipt_header: '',
  receipt_footer: 'Merci pour votre visite !',
  show_dual_currency: true,
  allow_credit_sales: true,
  allow_discounts: true,
  allow_out_of_stock: false,
  allow_product_click: true,
};

const DEFAULT_TENANT_CONTEXT: TenantContext = {
  business_name: 'Biashara One',
  base_currency: 'USD',
  exchange_rate: 2500,
  address: '',
  phone: '',
  tax_id: '',
  commerce_reg: '',
};

interface CashierAuthState {
  user: CashierUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLocked: boolean;
  isLoading: boolean;
  error: string | null;
  posSettings: PosSettings;
  tenantContext: TenantContext;

  // Actions
  loginWithPin: (identifier: string, pin: string) => Promise<boolean>;
  loginWithPassword: (identifier: string, password: string) => Promise<boolean>;
  bootstrapTenantData: () => Promise<void>;
  lockTerminal: () => void;
  unlockWithPin: (pin: string) => Promise<boolean>;
  logout: () => void;
  initFromStorage: () => void;
}

function buildCashierUser(rawUser: any): CashierUser {
  return {
    id: rawUser.id,
    username: rawUser.username || rawUser.email || '',
    email: rawUser.email,
    name: rawUser.name,
    full_name: rawUser.name || rawUser.username || rawUser.email,
    role: rawUser.role,
    store_id: rawUser.tenant?.id || rawUser.store_id || '',
    store_name: rawUser.tenant?.name || rawUser.store_name || 'Biashara One',
    has_pin: rawUser.has_pin,
  };
}

export const useCashierAuthStore = create<CashierAuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLocked: false,
  isLoading: false,
  error: null,
  posSettings: DEFAULT_POS_SETTINGS,
  tenantContext: DEFAULT_TENANT_CONTEXT,

  initFromStorage: () => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('biashara_pos_auth');
      const storedCtx = localStorage.getItem('biashara_pos_tenant_ctx');
      const storedSettings = localStorage.getItem('biashara_pos_settings');

      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.token && parsed?.user) {
          set({
            user: parsed.user,
            token: parsed.token,
            isAuthenticated: true,
            isLocked: false,
            tenantContext: storedCtx ? { ...DEFAULT_TENANT_CONTEXT, ...JSON.parse(storedCtx) } : DEFAULT_TENANT_CONTEXT,
            posSettings: storedSettings ? { ...DEFAULT_POS_SETTINGS, ...JSON.parse(storedSettings) } : DEFAULT_POS_SETTINGS,
          });
        }
      }
    } catch {
      // ignore corrupted storage
    }
  },

  bootstrapTenantData: async () => {
    const { user, tenantContext } = get();
    const baseCtx: TenantContext = {
      ...tenantContext,
      business_name: user?.store_name || tenantContext.business_name,
    };

    const [settingsRes, meRes, profileRes] = await Promise.all([
      edgeFetch<PosSettings>('tenants/pos-settings/'),
      edgeFetch<any>('tenants/me/'),
      edgeFetch<any>('tenants/profile/'),
    ]);

    const nextSettings: PosSettings =
      settingsRes.data && !settingsRes.error
        ? { ...DEFAULT_POS_SETTINGS, ...settingsRes.data }
        : get().posSettings;

    const nextContext: TenantContext = {
      business_name: meRes.data?.name || baseCtx.business_name,
      base_currency: meRes.data?.base_currency || baseCtx.base_currency,
      exchange_rate: Number(meRes.data?.current_exchange_rate || baseCtx.exchange_rate || 2500),
      address: profileRes.data?.address || baseCtx.address,
      phone: profileRes.data?.phone || baseCtx.phone,
      tax_id: profileRes.data?.tax_id || baseCtx.tax_id,
      commerce_reg: profileRes.data?.commerce_reg || baseCtx.commerce_reg,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem('biashara_pos_settings', JSON.stringify(nextSettings));
      localStorage.setItem('biashara_pos_tenant_ctx', JSON.stringify(nextContext));
    }

    set({ posSettings: nextSettings, tenantContext: nextContext });
  },

  loginWithPin: async (identifier: string, pin: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await edgeFetch<{
        access: string;
        refresh?: string;
        user: any;
      }>('users/auth/cashier-login/', {
        method: 'POST',
        body: JSON.stringify({ identifier, pin }),
      });

      if (response.error || !response.data?.user || !response.data?.access) {
        set({
          isLoading: false,
          error: response.error || 'Invalid identifier or PIN.',
        });
        return false;
      }

      const { access, user: rawUser } = response.data;
      const user = buildCashierUser(rawUser);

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
        tenantContext: {
          ...get().tenantContext,
          business_name: user.store_name || get().tenantContext.business_name,
          base_currency: rawUser.tenant?.base_currency || get().tenantContext.base_currency,
          exchange_rate: Number(rawUser.tenant?.current_exchange_rate || get().tenantContext.exchange_rate),
        },
      });

      await get().bootstrapTenantData();
      return true;
    } catch (err: unknown) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Authentication failed.',
      });
      return false;
    }
  },

  loginWithPassword: async (identifier: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await edgeFetch<{
        access: string;
        refresh?: string;
        user: any;
      }>('users/auth/cashier-login/', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });

      if (response.error || !response.data?.user || !response.data?.access) {
        set({
          isLoading: false,
          error: response.error || 'Invalid identifier or password.',
        });
        return false;
      }

      const { access, user: rawUser } = response.data;
      const user = buildCashierUser(rawUser);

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
        tenantContext: {
          ...get().tenantContext,
          business_name: user.store_name || get().tenantContext.business_name,
          base_currency: rawUser.tenant?.base_currency || get().tenantContext.base_currency,
          exchange_rate: Number(rawUser.tenant?.current_exchange_rate || get().tenantContext.exchange_rate),
        },
      });

      await get().bootstrapTenantData();
      return true;
    } catch (err: unknown) {
      set({
        isLoading: false,
        error: err instanceof Error ? err.message : 'Authentication failed.',
      });
      return false;
    }
  },

  lockTerminal: () => {
    set({ isLocked: true, error: null });
  },

  unlockWithPin: async (pin: string) => {
    const { user, loginWithPin } = get();
    if (!user) return false;
    return loginWithPin(user.username || user.email || '', pin);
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
