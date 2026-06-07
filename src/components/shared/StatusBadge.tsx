'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// ─── Status Badge ────────────────────────────────────────────────────────────

type StatusVariant = 'active' | 'suspended' | 'deleted' | 'pending' | 'trialing' | 'past_due';

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; className: string }
> = {
  active: {
    label: 'Active',
    className:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800',
  },
  suspended: {
    label: 'Suspended',
    className:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800',
  },
  deleted: {
    label: 'Deleted',
    className:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800',
  },
  pending: {
    label: 'Pending',
    className:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  },
  trialing: {
    label: 'Trialing',
    className:
      'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800',
  },
  past_due: {
    label: 'Past Due',
    className:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800',
  },
};

interface StatusBadgeProps {
  status: StatusVariant | string;
  className?: string;
  label?: React.ReactNode;
}

export function StatusBadge({ status, className, label }: StatusBadgeProps) {
  const key = status.toLowerCase().replace(/ /g, '_') as StatusVariant;
  const config = STATUS_CONFIG[key];

  if (!config) {
    return (
      <Badge
        variant="outline"
        className={cn('text-[10px] font-semibold uppercase tracking-wide', className)}
      >
        {label || status}
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px] font-semibold uppercase tracking-wide border',
        config.className,
        className,
      )}
    >
      {label || config.label}
    </Badge>
  );
}

// ─── Plan Badge ──────────────────────────────────────────────────────────────

type PlanTier = 'free' | 'basic' | 'pro' | 'premium' | 'enterprise';

const PLAN_CONFIG: Record<PlanTier, { className: string }> = {
  free: {
    className: 'bg-muted text-muted-foreground border-border',
  },
  basic: {
    className: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/30 dark:text-slate-400 dark:border-slate-700',
  },
  pro: {
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-800',
  },
  premium: {
    className: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800',
  },
  enterprise: {
    className: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800',
  },
};

interface PlanBadgeProps {
  plan?: string | null;
  className?: string;
}

export function PlanBadge({ plan, className }: PlanBadgeProps) {
  if (!plan) {
    return (
      <Badge
        variant="outline"
        className={cn('text-[10px] font-semibold uppercase tracking-wide bg-muted text-muted-foreground border-border', className)}
      >
        Free
      </Badge>
    );
  }

  const p = plan.toLowerCase() as PlanTier;
  const tier = (['enterprise', 'premium', 'pro', 'basic', 'free'] as PlanTier[]).find(
    (t) => p.includes(t),
  ) ?? null;

  const config = tier ? PLAN_CONFIG[tier] : null;

  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px] font-semibold uppercase tracking-wide border',
        config ? config.className : 'bg-muted text-muted-foreground border-border',
        className,
      )}
    >
      {plan}
    </Badge>
  );
}
