'use client';

import { AuthGuard } from '@/components/guards/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !user.is_superuser) {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (user && !user.is_superuser) {
    return null;
  }

  return (
    <AuthGuard>
      <DashboardShell>
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
