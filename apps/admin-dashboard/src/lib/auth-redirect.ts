import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

interface UserRedirectInfo {
  role: string | null;
  is_superuser: boolean;
  is_onboarded: boolean;
}

/**
 * Handles role-based redirection logic for authenticated users.
 */
export const handleAuthRedirect = (user: UserRedirectInfo, router: AppRouterInstance) => {
  const userRole = user.role?.toUpperCase();
  
  if (user.is_superuser) {
    router.push('/hq');
  } else if (userRole === 'ADMIN') {
    router.push('/system-admin');
  } else if (userRole === 'OWNER') {
    router.push('/dashboard');
  } else if (userRole === 'STAFF_MANAGER' || userRole === 'STAFF_CASHIER') {
    router.push('/staff');
  } else {
    router.push('/');
  }
};
