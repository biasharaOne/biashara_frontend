'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface DiffVisualizerProps {
  changeSet: Record<string, [any, any]> | null;
}

export function DiffVisualizer({ changeSet }: DiffVisualizerProps) {
  const t = useTranslations('AuditLogs.details');

  if (!changeSet || Object.keys(changeSet).length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground italic border rounded-lg bg-muted/30">
        {t('noChanges')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 px-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        <div>{t('before')}</div>
        <div>{t('after')}</div>
      </div>
      
      <div className="space-y-2">
        {Object.entries(changeSet).map(([key, value]) => {
          const [before, after] = Array.isArray(value) ? value : [null, value];
          
          return (
            <div key={key} className="group flex flex-col gap-1">
              <div className="px-4 text-[10px] font-bold text-muted-foreground/60 group-hover:text-muted-foreground transition-colors">
                {key}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className={cn(
                  "p-3 rounded-lg border text-sm font-mono overflow-hidden transition-colors",
                  "bg-red-500/5 border-red-500/10 text-red-600 dark:text-red-400"
                )}>
                  {renderValue(before)}
                </div>
                <div className={cn(
                  "p-3 rounded-lg border text-sm font-mono overflow-hidden transition-colors",
                  "bg-green-500/5 border-green-500/10 text-green-600 dark:text-green-400"
                )}>
                  {renderValue(after)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function renderValue(val: any): string {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
}
