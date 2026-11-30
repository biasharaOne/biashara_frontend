'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// ─── Status Badge ────────────────────────────────────────────────────────────

type StatusVariant = 'active' | 'suspended' | 'deleted' | 'pending' | 'trialing' | 'past_due';

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; dotColor: string }
> = {
  active: {
    label: 'Active',
    dotColor: 'bg-emerald-500',
  },
  suspended: {
    label: 'Suspended',
    dotColor: 'bg-amber-500',
  },
  deleted: {
    label: 'Deleted',
    dotColor: 'bg-destructive',
  },
  pending: {
    label: 'Pending',
    dotColor: 'bg-blue-500',
  },
  trialing: {
    label: 'Trialing',
    dotColor: 'bg-purple-500',
  },
  past_due: {
    label: 'Past Due',
    dotColor: 'bg-destructive',
  },
};

interface StatusBadgeProps {
  status: StatusVariant | string;
  className?: string;
  label?: React.ReactNode;
}

export function StatusBadge({ status, className, label }: StatusBadgeProps) {
  const key = (status || '').toLowerCase().replace(/ /g, '_') as StatusVariant;
  const config = STATUS_CONFIG[key];
  const displayLabel = label || (config ? config.label : status);
  const dotColor = config ? config.dotColor : 'bg-muted-foreground/40';
  const isPositive = key === 'active';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-normal',
        isPositive ? 'text-foreground' : 'text-muted-foreground',
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full shrink-0', dotColor)} />
      <span>{displayLabel}</span>
    </div>
  );
}

// ─── Plan Badge ──────────────────────────────────────────────────────────────

type PlanTier = 'free' | 'basic' | 'pro' | 'premium' | 'enterprise';

const PLAN_CONFIG: Record<PlanTier, { className: string }> = {
  free: {
    className: 'bg-muted/50 text-muted-foreground border-border/60',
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
        className={cn('text-xs font-normal rounded-md bg-muted/50 text-muted-foreground border-border/60', className)}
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
        'text-xs font-normal rounded-md border',
        config ? config.className : 'bg-muted/50 text-muted-foreground border-border/60',
        className,
      )}
    >
      {plan}
    </Badge>
  );
}
