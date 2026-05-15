'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Plus, CreditCard } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePlans } from '@/hooks/usePlans';
import { SubscriptionPlan } from '@/api/plans';
import { Link, useRouter } from '@/i18n/routing';
import { cn } from '@/lib/utils';

// Modular Components
import { PlanCard } from '@/components/features/system-admin/billing/PlanCard';
import { PlansTable } from '@/components/features/system-admin/billing/PlansTable';
import { PlansControls, PlanStatus } from '@/components/features/system-admin/billing/PlansControls';
import { PlanActionDialog } from '@/components/features/system-admin/billing/PlanActionDialog';

export default function PlansPage() {
  const t = useTranslations('Billing.plans');
  const router = useRouter();
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<PlanStatus>('all');
  const [viewMode, setViewMode] = React.useState<'grid' | 'table'>('grid');
  
  // Updated state to store the whole plan object for confirmation context
  const [selectedPlan, setSelectedPlan] = React.useState<SubscriptionPlan | null>(null);
  const [confirmMode, setConfirmMode] = React.useState<'archive' | 'restore'>('archive');

  const { plans, isLoading, deletePlan, restorePlan } = usePlans({
    search,
    is_deleted: statusFilter === 'all' ? 'all' : statusFilter === 'archived' ? true : false,
    is_active: statusFilter === 'all' ? 'all' : statusFilter === 'active' ? true : 'all',
  });

  const handleArchiveClick = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setConfirmMode('archive');
  };

  const handleRestoreClick = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setConfirmMode('restore');
  };

  const handleConfirmAction = async () => {
    if (selectedPlan) {
      if (confirmMode === 'archive') {
        await deletePlan(selectedPlan.id);
      } else {
        await restorePlan(selectedPlan.id);
      }
      setSelectedPlan(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">{t('title')}</h1>
          <p className="text-muted-foreground mt-1">{t('description')}</p>
        </div>
        <Link 
          href="/system-admin/billing/plans/new"
          className={cn(
            buttonVariants({ variant: 'default', size: 'default' }),
            "font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] h-10 px-6 rounded-full"
          )}
        >
          <Plus className="size-4 mr-2" />
          {t('addNew')}
        </Link>
      </div>

      {/* Controls */}
      <PlansControls
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Plans List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl w-full" />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="size-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <CreditCard className="size-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold">{t('noPlansFound')}</h3>
          <p className="text-muted-foreground mt-2">{t('tryAdjustingSearch')}</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan: SubscriptionPlan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onArchive={() => handleArchiveClick(plan)}
              onRestore={() => handleRestoreClick(plan)}
              isArchived={plan.is_deleted || statusFilter === 'archived'}
            />
          ))}
        </div>
      ) : (
        <PlansTable
          plans={plans}
          statusFilter={statusFilter}
          onArchive={handleArchiveClick}
          onRestore={handleRestoreClick}
        />
      )}

      {/* Action Confirmation */}
      <PlanActionDialog
        open={!!selectedPlan}
        onOpenChange={(open) => !open && setSelectedPlan(null)}
        mode={confirmMode}
        plan={selectedPlan}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
