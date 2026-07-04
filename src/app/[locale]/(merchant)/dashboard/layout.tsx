'use client';

import { AuthGuard } from '@/components/guards/AuthGuard';
import { TenantGuard } from '@/components/guards/TenantGuard';
import { DashboardShell } from '@/components/layout/DashboardShell';

import { OnboardingModal } from '@/components/features/onboarding/OnboardingModal';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <TenantGuard>
        <DashboardShell>
          {children}
        </DashboardShell>
        <OnboardingModal />
      </TenantGuard>
    </AuthGuard>
  );
}
