'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from '@/i18n/routing';

export const TenantGuard = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user && !user.is_superuser && !user.tenant) {
      router.push('/onboarding');
    }
  }, [user, router]);

  if (user && !user.is_superuser && !user.tenant) {
    return null;
  }

  return <>{children}</>;
};
