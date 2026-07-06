'use client';

import { AuthGuard } from '@/components/guards/AuthGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';
import { useRouter } from '@/i18n/routing';

import { SystemAdminSidebar } from '@/components/layout/SystemAdminSidebar';
import { SystemAdminNavbar } from '@/components/features/system-admin/navbar/SystemAdminNavbar';
import { Toaster } from 'sonner';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  // Temporary mock user for testing the sidebar in isolation
  const user = { name: 'Super User', email: 'admin@biashara.io', is_superuser: true, role: 'ADMIN' };

  return (
    <>
      <DashboardShell 
        sidebar={<SystemAdminSidebar className="relative z-10" />}
        navbar={<SystemAdminNavbar />}
      >
        {children}
      </DashboardShell>
      <Toaster position="top-right" richColors />
    </>
  );
}


