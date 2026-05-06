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
    router.push('/admin');
  } else if (userRole === 'ADMIN') {
    router.push('/admin-dashboard');
  } else if (userRole === 'OWNER') {
    if (!user.is_onboarded) {
      router.push('/onboarding');
    } else {
      router.push('/dashboard');
    }
  } else if (userRole === 'STAFF') {
    router.push('/staff-dashboard');
  } else {
    router.push('/');
  }
};
