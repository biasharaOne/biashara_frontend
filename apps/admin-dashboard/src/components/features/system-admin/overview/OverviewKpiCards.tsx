'use client';

import * as React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface OverviewKpiItem {
  label: string;
  value: string | number;
  deltaLabel: string;
  isPositive: boolean;
  headline: string;
  subtitle: string;
}

interface OverviewKpiCardsProps {
  items: OverviewKpiItem[];
}

export function OverviewKpiCards({ items }: OverviewKpiCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const TrendIcon = item.isPositive ? TrendingUp : TrendingDown;
        return (
          <div
            key={item.label}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5 transition-colors hover:border-border"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {item.label}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/60 px-2 py-0.5 text-[11px] font-medium tabular-nums',
                  item.isPositive
                    ? 'text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                <TrendIcon className="size-3" />
                {item.deltaLabel}
              </span>
            </div>

            <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground sm:text-3xl">
              {item.value}
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <span>{item.headline}</span>
                <TrendIcon className="size-3.5 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">{item.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
