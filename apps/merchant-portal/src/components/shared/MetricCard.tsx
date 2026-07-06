'use client';

import * as React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  /** Lucide icon component */
  icon: React.ElementType;
  label: string;
  value: string | number;
  /** Percentage delta — positive = up, negative = down, undefined = no trend */
  trend?: number;
  /** Icon and accent color class e.g. 'text-blue-500' */
  color?: string;
  /** Icon background class e.g. 'bg-blue-500/10' */
  bg?: string;
  /** Animation delay index (0-based) for staggered entrance */
  index?: number;
  className?: string;
}

/**
 * Shared metric/KPI card used in stats grids across System Admin pages.
 * Replaces TenantStats and UserStats duplicate implementations.
 */
export function MetricCard({
  icon: Icon,
  label,
  value,
  trend,
  color = 'text-foreground',
  bg = 'bg-muted',
  index = 0,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-card p-5 shadow-xs',
        'transition-shadow duration-200 hover:shadow-sm',
        className,
      )}
      style={{
        animationDelay: `${index * 60}ms`,
      }}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg',
            bg,
            color,
          )}
        >
          <Icon className="size-5" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">
            {label}
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-foreground">
              {value}
            </span>
            {trend !== undefined && trend !== 0 && (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 text-[11px] font-semibold',
                  trend > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500',
                )}
              >
                {trend > 0 ? (
                  <TrendingUp className="size-3" />
                ) : (
                  <TrendingDown className="size-3" />
                )}
                {Math.abs(trend)}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Subtle watermark icon */}
      <Icon
        className={cn(
          'absolute -right-3 -bottom-3 size-20 opacity-[0.04] pointer-events-none',
          color,
        )}
        aria-hidden
      />
    </div>
  );
}
