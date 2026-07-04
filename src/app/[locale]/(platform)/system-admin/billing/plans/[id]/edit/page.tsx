'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { PlanForm } from '@/components/features/system-admin/billing/PlanForm';
import { usePlan } from '@/hooks/usePlans';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditPlanPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: plan, isLoading } = usePlan(id);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[600px] w-full rounded-2xl" />
      </div>
    );
  }

  return <PlanForm plan={plan} readOnly={false} />;
}
