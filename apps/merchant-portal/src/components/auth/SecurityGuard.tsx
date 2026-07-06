'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from '@/i18n/routing';
import { useAuthStore } from '@/store/useAuthStore';

interface SecurityGuardProps {
  children: React.ReactNode;
}

export function SecurityGuard({ children }: SecurityGuardProps) {
  const { user, isAuthenticated } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Only enforce if the user is authenticated and the flag is true
    if (isAuthenticated && user?.must_change_password) {
      // Allow the user to stay on the force-change page
      if (!pathname.includes('/auth/password/force-change')) {
        console.warn('🛡️ [SecurityGuard] Force password change required. Redirecting...');
        router.replace('/auth/password/force-change');
      }
    }
  }, [isAuthenticated, user?.must_change_password, pathname, router]);

  // If the user must change password and they are NOT on the force-change page,
  // we block the rendering of the app content (sidebar/nav) to "lock" them.
  const isForceChangePage = pathname.includes('/auth/password/force-change');
  const shouldLock = isAuthenticated && user?.must_change_password && !isForceChangePage;

  if (shouldLock) {
    // We render nothing or a minimal loading state while the redirect happens
    return null;
  }

  return <>{children}</>;
}
