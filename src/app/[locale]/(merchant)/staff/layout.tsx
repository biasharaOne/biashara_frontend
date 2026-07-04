'use client';

import { AuthGuard } from '@/components/guards/AuthGuard';
import { TenantGuard } from '@/components/guards/TenantGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';

export default function StaffDashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const userRole = user?.role?.toUpperCase();
    if (user && !user.is_superuser && userRole !== 'STAFF') {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (user && !user.is_superuser && user?.role?.toUpperCase() !== 'STAFF') {
    return null;
  }

  return (
    <AuthGuard>
      <TenantGuard>
        <DashboardShell>
          {children}
        </DashboardShell>
      </TenantGuard>
    </AuthGuard>
  );
}
