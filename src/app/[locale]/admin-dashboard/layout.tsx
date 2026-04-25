'use client';

import { AuthGuard } from '@/components/guards/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const userRole = user?.role?.toUpperCase();
    if (user && !user.is_superuser && userRole !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (user && !user.is_superuser && user?.role?.toUpperCase() !== 'ADMIN') {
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
