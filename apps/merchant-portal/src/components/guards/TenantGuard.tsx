'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from '@/i18n/routing';

export const TenantGuard = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const userRole = user?.role?.toUpperCase();
    const isPlatformAdmin = userRole === 'ADMIN';

    if (user && !user.is_superuser && !isPlatformAdmin && !user.tenant) {
      router.push('/onboarding');
    }
  }, [user, router]);

  const userRole = user?.role?.toUpperCase();
  const isPlatformAdmin = userRole === 'ADMIN';

  if (user && !user.is_superuser && !isPlatformAdmin && !user.tenant) {
    return null;
  }

  return <>{children}</>;
};
