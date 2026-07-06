import { useAuthStore } from '@/store/useAuthStore';
import { useTenantStore } from '@/store/useTenantStore';

import { useRouter } from '@/i18n/routing';
import { authService } from '@/api/auth';

export const useAuth = () => {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const { tenantId, setTenantId } = useTenantStore();
  const router = useRouter();

  const logout = async () => {
    try {
      console.log('🚪 [useAuth] Initiating logout...');
      // 1. Call backend to clear cookies/session
      await authService.logout();
      console.log('✅ [useAuth] Backend logout successful');
    } catch (err) {
      console.error('⚠️ [useAuth] Backend logout failed:', err);
    } finally {
      // 2. Clear local state regardless of backend success
      clearAuth();
      setTenantId(null);
      console.log('🧹 [useAuth] Local state cleared');
      
      // 3. Redirect to login
      router.push('/auth/login');
      console.log('🚀 [useAuth] Redirected to login');
    }
  };

  return {
    user,
    tenant: tenantId,
    isAuthenticated,
    logout,
  };
};
