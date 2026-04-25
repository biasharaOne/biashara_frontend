import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';

export const useAuth = () => {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const { tenantId, setTenantId } = useTenantStore();

  return {
    user,
    tenant: tenantId,
    isAuthenticated,
    logout: () => {
      clearAuth();
      setTenantId(null);
    },
  };
};
